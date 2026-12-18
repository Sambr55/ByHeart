import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { CHRISTMAS_CRACKER, campaignById } from '@/content/campaigns/christmas-cracker'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * THE CAMPAIGN'S LIVE NUMBERS, for the website's "Where we are" counters (2026-12-18,
 * dub-site components/ChristmasClient.tsx Movement). Public, aggregate, nothing personal.
 *
 *   opened     people who opened a cracker in a real browser (robots and senders excluded)
 *   shared     people who started a share: a share is an intention, never proof of delivery
 *   pledged    people who said "count me in" to the January challenge
 *   gifted / redeemed / learners / challenges
 *              null until there is something real to count. The site shows its own
 *              "from" line for a null, rather than a zero that never had a chance to move.
 *
 * People, not taps: every count is distinct visitors, so a reload or a second tap never
 * inflates it. Cached for a minute at the edge so a busy page is one query a minute.
 */
export async function GET(request: Request) {
  const campaign = campaignById(new URL(request.url).searchParams.get('campaign') ?? '') ?? CHRISTMAS_CRACKER
  const headers = {
    'cache-control': 'public, s-maxage=60, stale-while-revalidate=300',
    'access-control-allow-origin': '*',
  }
  const sql = db()
  if (!sql) return NextResponse.json({ ok: false, reason: 'no database' }, { status: 503, headers })
  try {
    const [events, pledges] = await Promise.all([
      sql<{ event: string; people: number }[]>`
        select event, count(distinct visitor)::int as people
        from campaign_events
        where campaign = ${campaign.id} and event in ('opened', 'share_initiated')
        group by event
      `,
      sql<{ n: number }[]>`
        select count(*)::int as n from campaign_pledges where challenge = ${campaign.challenge.id}
      `,
    ])
    const people = (e: string) => events.find((r) => r.event === e)?.people ?? 0
    return NextResponse.json(
      {
        ok: true,
        campaign: campaign.id,
        opened: people('opened'),
        shared: people('share_initiated'),
        pledged: pledges[0]?.n ?? 0,
        gifted: campaign.gift.enabled ? 0 : null,
        redeemed: campaign.gift.enabled ? 0 : null,
        learners: null,
        challenges: null,
        at: new Date().toISOString(),
      },
      { headers },
    )
  } catch (err) {
    console.error('[campaign:stats]', err)
    return NextResponse.json({ ok: false }, { status: 500, headers })
  }
}
