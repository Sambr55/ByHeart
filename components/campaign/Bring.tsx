'use client'

import Link from 'next/link'
import type { Campaign } from '@/content/campaigns/types'
import { ShareSheet } from './ShareSheet'
import { useCrowd } from './Movement'

/**
 * BRING YOUR PEOPLE, TWO WAYS (Sam, 2026-12-19: "a recipient needs to be able to send an
 * individual message OR a generic one to a WhatsApp group").
 *
 *   one person   → the maker, to pick a card and write their name and a note (or, inside the
 *                  maker, `onOne` starts another card in place).
 *   a group chat → one message that says what the 2027 challenge is, with a cracker link of
 *                  its own (a buddy card, credited to the card it came from). The message is
 *                  shown before it is sent, so nobody posts something they haven't read.
 */
export function Bring({
  campaign,
  refId,
  greeting,
  onOne,
  only,
  join,
}: {
  campaign: Campaign
  /** The card this came from, for the referral chain; null for the generic one. */
  refId: string | null
  greeting: string
  onOne?: () => void
  /** Just the group-chat panel (the maker's "To a group chat" tab). */
  only?: 'group'
  /** Count the sender in when the group card is made (they haven't counted in anywhere else). */
  join?: boolean
}) {
  const B = campaign.movement.bring
  const T = campaign.theme
  const crowd = useCrowd(campaign)
  const groupCard = campaign.templates.find((x) => x.id === campaign.buddy.template)
  /* The message, with the real prices from the Dividend and the live count once it's in. */
  const d = campaign.movement.dividend
  const eur = (x: number) => '€' + x.toFixed(2)
  const at = (m: number) => d.steps.find((s) => s.members === m)?.price ?? d.start
  const target = crowd === null ? 100 : (d.steps.find((s) => s.members > crowd)?.members ?? crowd)
  const message = B.group.message
    .replace('{start}', eur(d.start))
    .replace('{p100}', eur(at(100)))
    .replace('{p1000}', eur(at(1000)))
    .replace('{floor}', eur(d.steps[d.steps.length - 1].price))
    .replace('{count}', crowd ? B.group.count.replace('{n}', crowd.toLocaleString('en-GB')).replace('{target}', target.toLocaleString('en-GB')) : '')

  async function mint(): Promise<{ url: string; id: string } | null> {
    try {
      const res = await fetch('/api/cracker', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          campaign: campaign.id,
          greeting,
          template: campaign.buddy.template,
          kind: 'buddy',
          ref: refId ?? undefined,
          source: 'group',
        }),
      }).then((r) => r.json() as Promise<{ ok: boolean; id?: string; path?: string; fallback?: string }>)
      const path = res.path ?? res.fallback
      if (!path) return null
      if (join && res.id) {
        await fetch('/api/cracker/pledge', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: res.id }) }).catch(() => null)
      }
      return { url: window.location.origin + path, id: res.id ?? campaign.genericId }
    } catch {
      return null
    }
  }

  const option = 'flex flex-col gap-3 rounded-3xl border border-white/20 bg-white/10 p-5 text-white backdrop-blur'
  return (
    <div className="flex flex-col gap-4">
      {only === 'group' ? null : (
      <div className={option}>
        <p className="font-display text-2xl font-extrabold">{B.one.head}</p>
        <p className="text-base text-white/85">{B.one.body}</p>
        {onOne ? (
          <button type="button" onClick={onOne} className="tap-target flex items-center justify-center rounded-full px-6 py-3.5 text-lg font-extrabold transition active:scale-95" style={{ background: T.gold, color: T.ink }}>
            {B.one.cta}
          </button>
        ) : (
          <Link href={'/cracker?' + (refId ? 'ref=' + refId + '&' : '') + 's=buddy-one'} className="tap-target flex items-center justify-center rounded-full px-6 py-3.5 text-lg font-extrabold transition active:scale-95" style={{ background: T.gold, color: T.ink }}>
            {B.one.cta}
          </Link>
        )}
      </div>
      )}

      <div className={option}>
        <p className="font-display text-2xl font-extrabold">{B.group.head}</p>
        <p className="text-base text-white/85">{B.group.body}</p>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/60">{B.group.preview}</p>
        {/* The message and its WhatsApp button in one panel (Sam, 2026-12-19). */}
        <ShareSheet
          mint={mint}
          text={message}
          subject="Learn Portuguese with me in 2027?"
          preview={
            <div className="whitespace-pre-line text-[15px] leading-snug text-[#111b21]">
              {/* What WhatsApp draws above the message: the group card itself. */}
              {groupCard?.look.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={'/cracker/card/og.jpg?t=' + groupCard.id + '&g=feliz-natal'} alt={groupCard.picture} width={1200} height={630} className="mb-3 w-full rounded-xl shadow" />
              ) : null}
              {message}
              <span className="mt-1 block text-[#027eb5] underline">app.thisisdub.club/x/…</span>
            </div>
          }
        />
      </div>
    </div>
  )
}
