import { NextResponse } from 'next/server'
import { absoluteUrl, currentUser } from '@/lib/auth'
import { billingConfigured, checkoutUrl, foundingLeft } from '@/lib/billing'
import { freeWindowOpen } from '@/lib/entitlements'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'sign in first' }, { status: 401 })
  /* Nothing is for sale until membership opens in February (lib/entitlements FREE_UNTIL). */
  if (freeWindowOpen()) {
    return NextResponse.json({ error: 'Membership opens on 1 February — everything is free until then.' }, { status: 409 })
  }
  if (!billingConfigured()) {
    return NextResponse.json(
      { error: 'Billing is not configured. Set STRIPE_SECRET_KEY and STRIPE_PRICE_PRO_MONTHLY.' },
      { status: 503 },
    )
  }

  /*
    Read from the body OR the query string, and never silently default on a money path.

    This read only the body. Pro.tsx sent a query string on a body-less POST, so the JSON
    parse threw, the catch swallowed it, and the ANNUAL button quietly charged monthly.
    A payment route that falls back to a different price than the one requested is the
    worst shape of bug there is: it succeeds, and the customer finds out on their
    statement.

    So it accepts both wire formats, and an interval it does not recognise is a 400
    rather than a guess.
  */
  const asked =
    (await request
      .json()
      .then((b: { interval?: string }) => b?.interval)
      .catch(() => undefined)) ?? new URL(request.url).searchParams.get('interval') ?? 'monthly'

  if (asked !== 'monthly' && asked !== 'annual' && asked !== 'founding') {
    return NextResponse.json({ error: 'unknown interval "' + asked + '"' }, { status: 400 })
  }
  // Founding is a real price id or it is nothing. Falling back to annual would charge
  // somebody £54 for the thing they were told cost £29, which is the worst possible
  // failure mode for a launch offer.
  if (asked === 'founding' && !process.env.STRIPE_PRICE_FOUNDING) {
    return NextResponse.json({ error: 'the founding offer is not configured' }, { status: 503 })
  }
  const interval: 'monthly' | 'annual' | 'founding' = asked
  /* The founding price is for the first 500 only — and closed, not substituted, once they are in. */
  if (interval === 'founding' && !((await foundingLeft()) ?? 0)) {
    return NextResponse.json({ error: 'the founding offer is full' }, { status: 409 })
  }

  /*
    A PRICE SETTING THAT IS NOT A PRICE ID, said plainly.

    STRIPE_PRICE_PRO_MONTHLY once held "£7.99 a month", the price's label rather than its
    id, and Stripe answered "No such price" from inside checkoutUrl as a bare 500. The
    learner saw a button that did nothing. Name the setting in the log so the fix is one
    edit in Vercel. Not folded into billingConfigured: that turning false makes everyone
    Pro, which is a worse failure than one plan that cannot be bought.
  */
  const priceSetting = {
    monthly: 'STRIPE_PRICE_PRO_MONTHLY',
    annual: 'STRIPE_PRICE_PRO_ANNUAL',
    founding: 'STRIPE_PRICE_FOUNDING',
  }[interval]
  if (!process.env[priceSetting]?.trim().startsWith('price_')) {
    console.error(priceSetting + ' is not a Stripe price id: it must start with price_')
    return NextResponse.json(
      { error: 'This plan cannot be bought right now. We have been told.' },
      { status: 503 },
    )
  }

  const url = await checkoutUrl({
    userId: user.id,
    email: user.email,
    interval,
    returnTo: absoluteUrl('/account'),
  })
  if (!url) return NextResponse.json({ error: 'could not start checkout' }, { status: 500 })
  return NextResponse.json({ url })
}
