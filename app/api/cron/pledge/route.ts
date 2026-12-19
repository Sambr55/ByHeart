import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { absoluteUrl } from '@/lib/auth'
import { sendChallengeMonth, sendPledgeReminder, sendable } from '@/lib/email'
import { pushConfigured, sendPush } from '@/lib/push'
import { challengeUnsubscribeUrl } from '@/lib/unsubscribe'
import { campaignById, CHRISTMAS_CRACKER } from '@/content/campaigns/christmas-cracker'
import { say, sayEn } from '@/content/numbers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * THE 2027 CHALLENGE REMINDERS, daily at 09:00 UTC (vercel.json).
 *
 *   email   On the 1st of each month of 2027 (or the first run after it), that month's
 *           challenge to everyone who asked for the monthly emails — once per month per
 *           person (last_month). After December's, the address is deleted. A row from
 *           before 2026-12-19 was promised one email on 1 January only: it gets January's
 *           and its address goes in the same statement, as it was told.
 *   push    The same, to phones that switched on challenge notifications.
 *   tidy    Names and notes on cards are cleared 90 days after the card was made (the
 *           privacy policy says so).
 *   end     Challenge push sign-ups end in January 2028; the campaign's per-person records
 *           (cards, pledges, events) are deleted from 1 February 2028.
 *
 * ?dry=1 says how many are due and sends nothing.
 */
const YEAR = 2027

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret && request.headers.get('authorization') !== 'Bearer ' + secret) {
    return NextResponse.json({ error: 'unauthorised' }, { status: 401 })
  }
  const dry = new URL(request.url).searchParams.get('dry') === '1'
  const sql = db()
  if (!sql) return NextResponse.json({ ok: false, reason: 'no database' })

  const now = new Date()
  const inYear = now.getUTCFullYear() === YEAR
  const month = now.getUTCMonth() // 0 = January
  const key = YEAR + '-' + String(month + 1).padStart(2, '0')

  const due = inYear
    ? await sql<{ id: number; campaign: string; email: string; monthly: boolean }[]>`
        select id, campaign, email, monthly from campaign_pledges
        where email is not null and unsubscribed_at is null
          and remind_on <= current_date
          and (last_month is null or (monthly and last_month < ${key}))
        order by id limit 400
      `
    : []

  if (dry) return NextResponse.json({ ok: true, month: inYear ? key : null, due: due.length })

  /* Tidy first: it needs nothing else to be configured. */
  const cleared = await sql`
    update campaign_cards set sender_name = null, recipient_name = null, message = null
    where created_at < now() - interval '90 days'
      and (sender_name is not null or recipient_name is not null or message is not null)
  `.then((r) => r.count).catch(() => 0)

  let sent = 0
  if (due.length && sendable()) {
    const origin = absoluteUrl('/').replace(/\/$/, '')
    const numbers = Array.from({ length: 10 }, (_, i) => ({ pt: say(i + 1), en: sayEn(i + 1) }))
    for (const row of due) {
      const campaign = campaignById(row.campaign)
      if (!campaign) continue
      const m = campaign.challenge.year[month]
      const url = absoluteUrl('/challenge?s=challenge-' + m.short.toLowerCase())
      const unsubscribe = row.monthly ? challengeUnsubscribeUrl(origin, row.id) : null
      const last = !row.monthly || month === 11
      const ok =
        month === 0 || !row.monthly
          ? await sendPledgeReminder({ to: row.email, head: campaign.challenge.head, numbers, url: absoluteUrl('/challenge?s=challenge-jan'), unsubscribe })
          : await sendChallengeMonth({ to: row.email, month: m.m, task: m.task, detail: m.detail, url, unsubscribe: unsubscribe!, last })
      if (ok) {
        if (last) await sql`update campaign_pledges set reminded_at = now(), last_month = ${key}, email = null where id = ${row.id}`
        else await sql`update campaign_pledges set reminded_at = now(), last_month = ${key} where id = ${row.id}`
        sent++
      }
    }
  }

  /* Phones: one push per month, the same day. */
  let pushed = 0
  if (inYear && pushConfigured()) {
    const m = CHRISTMAS_CRACKER.challenge.year[month]
    const id = 'challenge-' + key
    const subs = await sql<{ endpoint: string; p256dh: string; auth: string }[]>`
      select endpoint, p256dh, auth from push_subscriptions
      where expired_at is null and 'challenge' = any(topics) and not (${id} = any(coalesce(sent, '{}')))
      limit 500
    `
    for (const s of subs) {
      const result = await sendPush(s, { title: m.m + '’s challenge', body: m.task, url: '/challenge?s=challenge-' + m.short.toLowerCase() + '&n=push', tag: id })
      if (result === 'sent') {
        pushed++
        await sql`update push_subscriptions set sent = array_append(sent, ${id}) where endpoint = ${s.endpoint}`.catch(() => {})
      } else if (result === 'expired') {
        await sql`update push_subscriptions set expired_at = now() where endpoint = ${s.endpoint}`.catch(() => {})
      }
    }
  }

  /*
    THE CAMPAIGN'S END (2026-12-19, Sam agreed; the privacy policy says so). Challenge phone
    sign-ups end after December 2027's push; everything else the campaign kept per person
    goes on 1 February 2028. Only the overall totals were ever worth keeping, and they are
    in the analytics as numbers.
  */
  let retired = 0
  if (now >= new Date('2028-01-01T00:00:00Z')) {
    await sql`update push_subscriptions set topics = array_remove(topics, 'challenge') where 'challenge' = any(topics)`.catch(() => {})
    retired += await sql`delete from push_subscriptions where cadence = 'off' and topics = '{}'`.then((r) => r.count).catch(() => 0)
  }
  if (now >= new Date('2028-02-01T00:00:00Z')) {
    const ids = [CHRISTMAS_CRACKER.id]
    retired += await sql`delete from campaign_events where campaign = any(${ids})`.then((r) => r.count).catch(() => 0)
    retired += await sql`delete from campaign_pledges where campaign = any(${ids})`.then((r) => r.count).catch(() => 0)
    retired += await sql`delete from campaign_cards where campaign = any(${ids})`.then((r) => r.count).catch(() => 0)
  }

  return NextResponse.json({ ok: true, month: inYear ? key : null, due: due.length, sent, pushed, cleared, retired, email: sendable() })
}
