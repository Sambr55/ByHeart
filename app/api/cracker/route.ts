import { NextResponse } from 'next/server'
import { currentUser, ensureDevice } from '@/lib/auth'
import { cleanSource, createCard } from '@/lib/campaigns'
import { CHRISTMAS_CRACKER, campaignById } from '@/content/campaigns/christmas-cracker'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Make a cracker and hand back its link (2026-12-18).
 *
 * Anybody can, with no account: the cracker is the growth loop, and asking for a sign-in
 * before somebody can send a greeting would stop most of them sending it. Every field is
 * re-read and clamped here, because this is a public page minted by an anonymous caller.
 * The names are the fields somebody could use to put words in another person's mouth,
 * so they get the shortest caps.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, reason: 'invalid json' }, { status: 400 })
  }
  const text = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
  const campaign = campaignById(text(body.campaign, 40)) ?? CHRISTMAS_CRACKER
  const greeting = campaign.greetings.find((g) => g.key === body.greeting)?.key ?? campaign.greetings[0].key
  const template = campaign.templates.find((t) => t.id === body.template)?.id
  if (!template) return NextResponse.json({ ok: false, reason: 'Pick who it’s for.' }, { status: 400 })

  const device = await ensureDevice()
  const user = await currentUser()
  const id = await createCard({
    campaign,
    greeting,
    template,
    senderName: text(body.from, 30),
    recipientName: text(body.to, 30),
    message: text(body.message, 160),
    ref: text(body.ref, 16),
    kind: body.kind === 'buddy' ? 'buddy' : 'card',
    source: cleanSource(String(body.source ?? '')),
    userId: user?.id ?? null,
    deviceId: device,
  })
  if (!id) {
    return NextResponse.json(
      { ok: false, reason: 'Personal crackers aren’t switched on here yet — share the everyone one instead.', fallback: '/x/' + campaign.genericId },
      { status: 503 },
    )
  }
  return NextResponse.json({ ok: true, id, path: '/x/' + id })
}
