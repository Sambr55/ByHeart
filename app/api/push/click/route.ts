import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * WHAT HAPPENED WHEN A NOTIFICATION WAS TAPPED (2026-12-02).
 *
 * A tapped line did nothing on Sam's iPhone, twice, and from here there was no way to tell
 * which step failed: whether the tap reached the service worker, whether it found the open
 * app, whether the app heard it. The worker and the page each report one word to this
 * route and it goes in the log. No identity, no endpoint — a stage, a count and the path.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { stage?: unknown; clients?: unknown; path?: unknown }
  const stage = typeof body.stage === 'string' ? body.stage.slice(0, 40) : 'unknown'
  const clients = typeof body.clients === 'number' ? body.clients : null
  const path = typeof body.path === 'string' ? body.path.slice(0, 120) : null
  console.log('[push-click] ' + stage + (clients === null ? '' : ' clients=' + clients) + (path ? ' ' + path : ''))
  return NextResponse.json({ ok: true })
}
