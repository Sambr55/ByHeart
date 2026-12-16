import { NextResponse } from 'next/server'
import { runChecks } from '@/lib/health'
import { sendHealthEmail } from '@/lib/email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * THE DAILY CHECK (vercel.json), emailing ALERT_EMAIL when anything is wrong — and on a
 * Monday even when nothing is, so a silent inbox means "fine" rather than "the check died".
 * See lib/health.ts for what is checked. ?send=1 emails now whatever the result, to see one.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret && request.headers.get('authorization') !== 'Bearer ' + secret) {
    return NextResponse.json({ error: 'unauthorised' }, { status: 401 })
  }
  const checks = await runChecks()
  const failing = checks.filter((c) => !c.ok)
  const monday = new Date().getUTCDay() === 1
  const force = new URL(request.url).searchParams.get('send') === '1'
  const to = process.env.ALERT_EMAIL?.trim()

  let emailed = false
  if (to && (failing.length > 0 || monday || force)) {
    emailed = await sendHealthEmail({ to, checks })
  }
  if (failing.length) console.error('[health] ' + failing.map((c) => c.name + ': ' + c.detail).join(' | '))
  return NextResponse.json({ ok: failing.length === 0, failing: failing.length, emailed, alertEmailSet: Boolean(to), checks })
}
