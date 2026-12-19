import 'server-only'
import { randomBytes } from 'node:crypto'
import { db } from '@/lib/db'
import { CAMPAIGNS, campaignById } from '@/content/campaigns/christmas-cracker'
import type { Campaign } from '@/content/campaigns/types'

/**
 * SHAREABLE CAMPAIGN CARDS (2026-12-18). The Christmas cracker is the first.
 *
 * A card is an opaque id. The link carries that id and nothing else: the sender's name, the
 * recipient's and the message are read from here when the page renders, so a forwarded
 * link or a preview robot never learns anything a stranger shouldn't.
 *
 * Works with no database: the generic card (the campaign's `genericId`) needs no row, so
 * the cracker can be opened and shared from any deployment. Personal cards need one.
 */

export interface Card {
  id: string
  campaign: Campaign
  greeting: string
  template: string
  senderName: string | null
  recipientName: string | null
  message: string | null
  ref: string | null
  /** True for the campaign's own card, which has no sender. */
  generic: boolean
  deviceId: string | null
}

/* No 0/o/1/l/i: an id read out loud or retyped from a screenshot should survive it. */
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

function opaqueId(): string {
  const bytes = randomBytes(10)
  let out = ''
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length]
  return out
}

export function genericCard(campaign: Campaign): Card {
  return {
    id: campaign.genericId,
    campaign,
    /* The Boas Festas card says Boas Festas: the greeting inside matches the picture. */
    greeting: campaign.greetings.find((g) => g.key === 'boas-festas')?.key ?? campaign.greetings[0].key,
    template: 'boas-festas',
    senderName: null,
    recipientName: null,
    message: null,
    ref: null,
    generic: true,
    deviceId: null,
  }
}

export async function getCard(id: string): Promise<Card | null> {
  const generic = CAMPAIGNS.find((c) => c.genericId === id)
  if (generic) return genericCard(generic)
  if (!/^[a-z0-9]{6,16}$/.test(id)) return null
  const sql = db()
  if (!sql) return null
  const rows = await sql<
    {
      id: string
      campaign: string
      greeting: string
      template: string
      sender_name: string | null
      recipient_name: string | null
      message: string | null
      ref: string | null
      device_id: string | null
    }[]
  >`select id, campaign, greeting, template, sender_name, recipient_name, message, ref, device_id
    from campaign_cards where id = ${id}`
  const r = rows[0]
  const campaign = r && campaignById(r.campaign)
  if (!r || !campaign) return null
  return {
    id: r.id,
    campaign,
    greeting: r.greeting,
    template: r.template,
    senderName: r.sender_name,
    recipientName: r.recipient_name,
    message: r.message,
    ref: r.ref,
    generic: false,
    deviceId: r.device_id,
  }
}

export interface NewCard {
  campaign: Campaign
  greeting: string
  template: string
  senderName?: string
  recipientName?: string
  message?: string
  ref?: string
  kind: 'card' | 'buddy'
  source?: string
  userId: string | null
  deviceId: string | null
}

export async function createCard(c: NewCard): Promise<string | null> {
  const sql = db()
  if (!sql) return null
  /* A ref only counts when it is a real card (or the generic one, which has no row to point at). */
  const ref = c.ref && (await getCard(c.ref)) && !CAMPAIGNS.some((x) => x.genericId === c.ref) ? c.ref : null
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = opaqueId()
    try {
      await sql`
        insert into campaign_cards
          (id, campaign, greeting, template, sender_name, recipient_name, message, ref, kind, source, user_id, device_id)
        values
          (${id}, ${c.campaign.id}, ${c.greeting}, ${c.template}, ${c.senderName || null}, ${c.recipientName || null},
           ${c.message || null}, ${ref}, ${c.kind}, ${c.source || null}, ${c.userId}, ${c.deviceId})
      `
      await recordEvent({
        cardId: id,
        campaign: c.campaign.id,
        event: c.kind === 'buddy' ? 'buddy_created' : 'created',
        visitor: c.deviceId ?? 'anon:' + id,
        source: c.source,
      })
      /* The card it came from gets the credit too, so "which cards make more cards" is one query. */
      if (ref && c.deviceId) {
        await recordEvent({ cardId: ref, campaign: c.campaign.id, event: 'passed_on', visitor: c.deviceId, detail: id })
      }
      return id
    } catch (err) {
      /* A collision on a 31^10 id is all but impossible; anything else is worth seeing. */
      if (attempt === 4) console.error('[campaign:create]', err)
    }
  }
  return null
}

/* What the funnel counts (spec §8). A share is an intention, not a delivery: it is called share_initiated. */
export const EVENTS = [
  'created',
  'share_initiated',
  'opened',
  'pulled',
  'pronounced',
  'pledged',
  'buddy_created',
  'passed_on',
  'gift_purchased',
  'gift_redeemed',
] as const
export type CampaignEvent = (typeof EVENTS)[number]

/* Link-preview fetchers, crawlers and headless browsers. None of them is a person opening a cracker. */
const ROBOT =
  /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|slack|discord|skype|preview|embedly|headless|lighthouse|curl|wget|python|node-fetch|axios/i

export function isRobot(userAgent: string | null): boolean {
  return !userAgent || ROBOT.test(userAgent)
}

export async function recordEvent(e: {
  cardId: string
  campaign: string
  event: CampaignEvent
  visitor: string
  detail?: string
  source?: string | null
}): Promise<void> {
  const sql = db()
  if (!sql) return
  try {
    await sql`
      insert into campaign_events (card_id, campaign, event, detail, visitor, source)
      values (${e.cardId}, ${e.campaign}, ${e.event}, ${(e.detail ?? '').slice(0, 40)}, ${e.visitor}, ${e.source ?? null})
      on conflict do nothing
    `
  } catch (err) {
    /* Counting must never break the cracker. */
    console.error('[campaign:event]', err)
  }
}

/** Sign up to the challenge. Returns how many people have, this one included — the learner hears it in Portuguese. */
export async function pledge(p: {
  campaign: Campaign
  cardId: string | null
  visitor: string
  email: string | null
  /** The monthly 2027 emails, with the words the address was given against. */
  monthly?: { consent: string } | null
}): Promise<{ ok: boolean; n: number | null }> {
  const sql = db()
  if (!sql) return { ok: false, n: null }
  const ch = p.campaign.challenge
  const monthly = Boolean(p.email && p.monthly)
  const consent = monthly ? p.monthly!.consent.slice(0, 600) : null
  await sql`
    insert into campaign_pledges (campaign, challenge, card_id, visitor, email, remind_on, monthly, consent, consented_at)
    values (${p.campaign.id}, ${ch.id}, ${p.cardId}, ${p.visitor}, ${p.email}, ${p.email ? ch.remindOn : null},
            ${monthly}, ${consent}, ${monthly ? new Date() : null})
    on conflict (challenge, visitor) do update
      set email = coalesce(excluded.email, campaign_pledges.email),
          remind_on = coalesce(excluded.remind_on, campaign_pledges.remind_on),
          monthly = campaign_pledges.monthly or excluded.monthly,
          consent = coalesce(excluded.consent, campaign_pledges.consent),
          consented_at = coalesce(excluded.consented_at, campaign_pledges.consented_at),
          unsubscribed_at = case when excluded.email is not null then null else campaign_pledges.unsubscribed_at end
  `
  const [{ n }] = await sql<{ n: number }[]>`
    select count(*)::int as n from campaign_pledges where challenge = ${ch.id}
  `
  if (p.cardId) {
    await recordEvent({ cardId: p.cardId, campaign: p.campaign.id, event: 'pledged', visitor: p.visitor })
  }
  return { ok: true, n }
}

export function cleanSource(s: string | null | undefined): string | undefined {
  const v = (s ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24)
  return v || undefined
}
