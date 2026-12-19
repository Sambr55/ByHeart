import { NextResponse } from 'next/server'
import { ensureDevice } from '@/lib/auth'
import { getCard, pledge } from '@/lib/campaigns'
import { say } from '@/content/numbers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * "Count me in!" — the January challenge (2026-12-18).
 *
 * The email is optional and asked for one purpose, stated next to the field. Since
 * 2026-12-19 that is the 2027 challenge, one email on the 1st of each month (monthly: true,
 * with the consent wording stored as given); older rows keep their one-email promise. It is
 * cleared on unsubscribe or after the last one (app/api/cron/pledge).
 *
 * The answer comes back as the pledger's place in the count, in Portuguese — "és o número
 * quarenta e dois" — so even the thank-you is a number to learn.
 */
export async function POST(request: Request) {
  let body: { id?: string; email?: string; monthly?: boolean; consent?: string }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const card = await getCard(String(body.id ?? ''))
  if (!card) return NextResponse.json({ ok: false, reason: 'That cracker has gone.' }, { status: 404 })
  const raw = String(body.email ?? '').trim().toLowerCase()
  if (raw && !/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(raw)) {
    return NextResponse.json({ ok: false, reason: 'That doesn’t look like an email.' }, { status: 400 })
  }
  const visitor = await ensureDevice()
  const email = raw.slice(0, 200) || null
  const monthly = email && body.monthly ? { consent: String(body.consent ?? card.campaign.challenge.reminders.email.consent) } : null
  const { ok, n } = await pledge({ campaign: card.campaign, cardId: card.id, visitor, email, monthly })
  if (!ok) return NextResponse.json({ ok: true, n: null, saved: false })
  return NextResponse.json({ ok: true, saved: true, n, pt: n && n <= 100 ? say(n) : null })
}
