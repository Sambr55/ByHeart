import { NextResponse } from 'next/server'
import { billingConfigured, foundingLeft } from '@/lib/billing'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * IS THE FOUNDING OFFER OPEN, AND HOW MANY PLACES ARE LEFT (2026-11-29).
 *
 * The Pro page asks this before it shows the founding button. Counting walks Stripe's
 * subscriptions, so the answer is kept for five minutes per server instance: a count a few
 * minutes stale is fine on a page, and checkout counts again, exactly, before it charges.
 * Closed (left 0) whenever it cannot be counted — never shown open on a guess.
 */
const KEEP_MS = 5 * 60_000
let kept: { at: number; left: number } | null = null

export async function GET() {
  if (!billingConfigured() || !process.env.STRIPE_PRICE_FOUNDING) {
    return NextResponse.json({ open: false, left: 0 })
  }
  if (!kept || Date.now() - kept.at > KEEP_MS) {
    const left = await foundingLeft().catch(() => null)
    /* A failed count is not kept: the next visitor asks Stripe again. */
    if (left === null) return NextResponse.json({ open: false, left: 0 })
    kept = { at: Date.now(), left }
  }
  return NextResponse.json({ open: kept.left > 0, left: kept.left })
}
