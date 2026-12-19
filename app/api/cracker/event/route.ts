import { NextResponse } from 'next/server'
import { ensureDevice } from '@/lib/auth'
import { EVENTS, cleanSource, getCard, isRobot, recordEvent, type CampaignEvent } from '@/lib/campaigns'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * One step of the cracker funnel (spec §8), counted once per card, step and phone.
 *
 * Sent from the page after it has rendered in a real browser, so a link-preview robot that
 * fetches the HTML never counts as an open. The sender opening their own cracker to check
 * it is not an open either. Only the steps a visitor can take are accepted from here:
 * `created` and the gift steps are recorded by the server that does them.
 */
const FROM_PAGE: CampaignEvent[] = ['share_initiated', 'opened', 'pulled', 'pronounced']

export async function POST(request: Request) {
  if (isRobot(request.headers.get('user-agent'))) return NextResponse.json({ ok: true, counted: false })
  let body: { id?: string; event?: string; detail?: string; source?: string }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const event = EVENTS.find((e) => e === body.event)
  if (!event || !FROM_PAGE.includes(event)) return NextResponse.json({ ok: false }, { status: 400 })
  const card = await getCard(String(body.id ?? ''))
  if (!card) return NextResponse.json({ ok: false }, { status: 404 })
  /* The sender checking their own cracker isn't an open: compared, never stored. */
  const device = await ensureDevice()
  if (event !== 'share_initiated' && card.deviceId && card.deviceId === device) {
    return NextResponse.json({ ok: true, counted: false })
  }
  /*
    COUNTED WITHOUT KNOWING WHO (2026-12-19, Sam agreed): campaign counts carry no device id,
    so counting a visit needs no cookie consent. Each event is its own random row; a reload
    can count twice, which a campaign funnel can live with.
  */
  await recordEvent({
    cardId: card.id,
    campaign: card.campaign.id,
    event,
    visitor: 'anon-' + crypto.randomUUID(),
    detail: cleanSource(body.detail),
    source: cleanSource(body.source),
  })
  return NextResponse.json({ ok: true, counted: true })
}
