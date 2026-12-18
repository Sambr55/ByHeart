import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { absoluteUrl } from '@/lib/auth'
import { sendPledgeReminder, sendable } from '@/lib/email'
import { campaignById } from '@/content/campaigns/christmas-cracker'
import { say, sayEn } from '@/content/numbers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * THE CHALLENGE REMINDERS, daily (vercel.json), sending only on and after the day each one
 * was asked for — 1 January for the Christmas cracker (2026-12-18).
 *
 * Each address is used once: it is cleared in the same statement that marks the row sent,
 * which is the promise made next to the field. ?dry=1 says how many are due and sends nothing.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret && request.headers.get('authorization') !== 'Bearer ' + secret) {
    return NextResponse.json({ error: 'unauthorised' }, { status: 401 })
  }
  const dry = new URL(request.url).searchParams.get('dry') === '1'
  const sql = db()
  if (!sql) return NextResponse.json({ ok: false, reason: 'no database' })
  const due = await sql<{ id: number; campaign: string; email: string }[]>`
    select id, campaign, email from campaign_pledges
    where email is not null and reminded_at is null and remind_on <= current_date
    order by id limit 400
  `
  if (dry) return NextResponse.json({ ok: true, due: due.length })
  if (!sendable()) return NextResponse.json({ ok: false, reason: 'email is not configured', due: due.length })

  const numbers = Array.from({ length: 10 }, (_, i) => ({ pt: say(i + 1), en: sayEn(i + 1) }))
  let sent = 0
  for (const row of due) {
    const campaign = campaignById(row.campaign)
    if (!campaign) continue
    const ok = await sendPledgeReminder({ to: row.email, head: campaign.challenge.head, numbers, url: absoluteUrl('/?s=pledge') })
    if (ok) {
      await sql`update campaign_pledges set reminded_at = now(), email = null where id = ${row.id}`
      sent++
    }
  }
  return NextResponse.json({ ok: true, due: due.length, sent })
}
