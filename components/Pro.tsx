'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PLANS, PRICING, freeWindowOpen } from '@/lib/entitlements'
import { BottomNav, BottomNavSpace } from '@/components/BottomNav'
import { Back } from '@/components/Back'
import { useEntitlements } from '@/engine/useEntitlements'

/**
 * The page you land on when a crate is beyond the free five.
 *
 * Written to be read rather than to convert — but it does have to make the case.
 *
 * It used to open "Right now, every line in DUB is spoken by a robot", and carry a panel
 * headed NOT BUILT YET listing three things the membership does not include. The theory
 * was that candour sells. It does not read as candour on a sales page: a visitor cannot
 * tell an honest disclosure from a warning, and the first thing the page did was argue
 * against itself. So it leads with what the membership is, and the one thing it must not
 * do — claim something untrue — is handled where it belongs, by not selling anything
 * until it is true. `billingConfigured` gates the buttons and the page says so plainly
 * when it is false.
 *
 * What it must never do: hurry anybody. No countdown, no "limited time", no strike-
 * through price theatre. The product's whole argument is that manufactured deadlines do
 * not produce speakers, and a paywall that contradicts the deal screen is the product
 * arguing with itself at the till.
 */
/** Where a price sends someone without an account: sign in, then back to this page. */
const SIGN_IN_FOR_PRO = '/signin?next=%2Fpro'

export function Pro() {
  const access = useEntitlements()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  /**
   * A JSON body, because that is what the route reads.
   *
   * This sent the interval as a QUERY STRING on a body-less POST. The route does
   * `await request.json()`, which throws on an empty body, catches, and falls back to
   * 'monthly' — so the ANNUAL button charged monthly. Account.tsx had always sent a
   * body; two components, two wire formats, one route. It was masked only because the
   * buttons are gated behind billing being configured, which it is not yet.
   */
  async function go(path: string, body?: Record<string, string>) {
    /*
     * SIGN-IN COMES FIRST, AND IT IS A STEP, NOT AN ERROR (2026-11-29). Checkout needs an
     * account, and a learner without one tapped a price and got the route's 401 printed in
     * link colour — "sign in first" — that went nowhere. Send them to sign in, and back here.
     */
    if (!access.signedIn) {
      window.location.assign(SIGN_IN_FOR_PRO)
      return
    }
    setBusy(path)
    setError(null)
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body ?? {}),
      })
      if (res.status === 401) {
        window.location.assign(SIGN_IN_FOR_PRO)
        return
      }
      const reply = (await res.json()) as { url?: string; error?: string }
      if (reply.url) window.location.href = reply.url
      else setError(reply.error ?? 'That did not work.')
    } catch {
      setError('That did not work.')
    }
    setBusy(null)
  }

  /*
    FREE UNTIL FEBRUARY makes everybody 'pro' (lib/entitlements), which hid the prices behind
    "You already have it" for everyone (review, 2026-12-19). While the window is open, only a
    comped account counts as already having it; everybody else sees what February costs.
  */
  const pro = access.entitlements.plan === 'pro' && (!freeWindowOpen() || access.comped)

  /*
   * THE FOUNDING OFFER, WHEN IT IS OPEN (2026-11-29). £29 a year for the first 500, and the
   * button only appears while places are left — counted at Stripe, never guessed. When it
   * is open it leads, because it is the one thing on this page that runs out.
   */
  const [founding, setFounding] = useState<{ open: boolean; left: number } | null>(null)
  useEffect(() => {
    if (!access.billingReady || pro) return
    let live = true
    fetch('/api/billing/founding')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { open?: boolean; left?: number } | null) => {
        if (live && d) setFounding({ open: Boolean(d.open), left: d.left ?? 0 })
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [access.billingReady, pro])
  const foundingOpen = Boolean(founding?.open)

  return (
    <main
      data-stage="CHOICE"
      className="mx-auto flex min-h-svh w-full max-w-md flex-col bg-bg text-fg"
    >
      <header className="bar sticky top-0 z-30 flex items-center gap-3 px-5 py-3">
        <Back />
        <span className="eyebrow flex-1">DUB</span>
      </header>

      <div className="flex flex-1 flex-col gap-6 px-5 pb-10 pt-6">
        {pro ? (
          <div>
            <h1 className="display text-balance text-2xl">You already have it.</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {access.comped
                ? 'On the house. Nothing to pay and nothing to manage.'
                : 'Every vibe, every drop, and whatever comes next.'}
            </p>
            <Link
              href="/club"
              className="eyebrow mt-6 inline-block text-accent underline underline-offset-4"
            >
              YOUR VIBES
            </Link>
          </div>
        ) : (
          <>
            <div>
              <p className="eyebrow text-muted">THE MONEY</p>
              <h1 className="display mt-3 text-balance text-2xl">Every level, every room, every city.</h1>
              <p className="mt-3 text-sm leading-relaxed text-fg/85">
                The first two levels of your path are free for good. Membership opens the rest — every level of
                every path, every room, and every new city as it opens.
              </p>
              {/*
                THE FIRST WEEK FREE (Sam, 2026-11-05). Said once and plainly, with the way out in
                the same breath: a trial nobody can see the end of is the thing that loses trust.
              */}
              {/*
                SAID ONLY WHEN IT IS TRUE (2026-11-28). The website says "free while we're in early
                access, no card"; this said "your first week is free" on a page with nothing to buy.
                Two offers for one product. The trial line now shows only once billing is open.
              */}
              {/* FREE UNTIL FEBRUARY (Sam, 2026-12-19), said where the price is. */}
              {freeWindowOpen() ? (
                <p className="mt-3 rounded border border-accent/40 bg-accent/10 px-3 py-2 text-sm font-semibold" data-testid="pro-free-window">
                  Everything’s free until 1 February — no card needed. Membership opens in February.
                </p>
              ) : null}
              {access.billingReady && !freeWindowOpen() ? (
                <p className="mt-3 text-sm leading-relaxed text-muted" data-testid="pro-trial">
                  Your first week is free. Cancel any time in that week, from Account, and you pay nothing.
                </p>
              ) : null}
            </div>

            <section className="rounded border border-line bg-bg-elev p-5">
              <p className="eyebrow text-accent">{PLANS.pro.name ?? 'DUB'}</p>
              <p className="mt-3 text-sm">{PLANS.pro.line}</p>
              <ul className="mt-3 space-y-1">
                {PLANS.pro.includes.map((i) => (
                  <li key={i} className="flex gap-3 text-sm text-fg/80">
                    <span className="text-accent">·</span>
                    {i}
                  </li>
                ))}
              </ul>

              {/*
                THE PRICE IS ALWAYS ON THE PAGE (2026-11-28). The launch review found /pro, logged
                out, with no price and no button: the whole box waited on access.known, so a
                stranger deciding whether DUB is worth it saw a list of benefits and no number.
                The number does not depend on who is looking.
              */}
              <p className="mt-4 text-sm font-semibold" data-testid="pro-price">
                €{PRICING.annual.eur} a year, or from €{PRICING.monthly.eur} a month — the monthly price falls as more of us join the 2027 challenge, and once set it never goes up.
              </p>
              {/*
                NOTHING FOR SALE UNTIL FEBRUARY (2026-12-19). Everything is free until then, the
                monthly price is whatever the 2027 challenge reaches by 31 January, and Stripe's
                prices are still in pounds — so the buy buttons stay hidden until the window closes.
              */}
              {!access.known ? null : access.billingReady && !freeWindowOpen() ? (
                <div className="mt-6 flex flex-wrap gap-3">
                  {foundingOpen ? (
                    <div className="w-full rounded border border-accent/40 p-4" data-testid="pro-founding-box">
                      <p className="eyebrow text-accent">
                        FIRST {PRICING.founding.cap} ONLY · {founding?.left} LEFT
                      </p>
                      <p className="mt-2 text-sm leading-relaxed">
                        €{PRICING.founding.eur} a year instead of €{PRICING.annual.eur}. {PRICING.founding.line}
                      </p>
                      <button
                        type="button"
                        data-testid="pro-founding"
                        onClick={() => go('/api/billing/checkout', { interval: 'founding' })}
                        disabled={busy !== null}
                        className="tap-target mt-3 rounded-full bg-accent px-5 py-3 text-xs tracking-widest text-accent-ink"
                      >
                        FOUNDING · €{PRICING.founding.eur} A YEAR
                      </button>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    data-testid="pro-annual"
                    onClick={() => go('/api/billing/checkout', { interval: 'annual' })}
                    disabled={busy !== null}
                    className={
                      foundingOpen
                        ? 'tap-target rounded-full border border-line px-5 py-3 text-xs tracking-widest'
                        : 'tap-target rounded-full bg-accent px-5 py-3 text-xs tracking-widest text-accent-ink'
                    }
                  >
                    ANNUAL · €{PRICING.annual.eur} A YEAR
                  </button>
                  <button
                    type="button"
                    onClick={() => go('/api/billing/checkout', { interval: 'monthly' })}
                    disabled={busy !== null}
                    className="tap-target rounded-full border border-line px-5 py-3 text-xs tracking-widest"
                  >
                    MONTHLY · €{PRICING.monthly.eur} A MONTH
                  </button>
                  <p className="w-full text-xs text-muted">
                    {freeWindowOpen()
                      ? 'Subscribe now and you won’t be charged until 1 February.'
                      : 'First week free on ' + (foundingOpen ? 'any of them' : 'either') + '. No charge until day 8.'}
                    {access.signedIn ? null : ' You sign in with your email first, then come straight back here.'}
                  </p>
                </div>
              ) : (
                <p className="mt-6 text-xs leading-relaxed text-muted">
                  {freeWindowOpen()
                    ? 'Membership opens on 1 February 2027, at the price we reach together in the 2027 challenge. Until then everything is free — nothing here is for sale yet.'
                    : 'Memberships are not open yet, and everything is free while DUB is in early access. Nothing here is for sale today — this page exists so you know what is coming and what it pays for.'}
                </p>
              )}
              {error ? <p className="mt-3 text-xs text-accent">{error}</p> : null}
            </section>

            <section>
              <p className="eyebrow text-muted">ALWAYS FREE</p>
              <ul className="mt-3 space-y-1">
                {PLANS.free.includes.map((i) => (
                  <li key={i} className="flex gap-3 text-sm text-muted">
                    <span className="text-muted">·</span>
                    {i}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                And everything you have already learned stays yours whatever you decide. We
                are never going to charge you to look at your own Portuguese.
              </p>
            </section>

            {!access.signedIn ? (
              <p className="text-xs leading-relaxed text-muted">
                Got a code?{' '}
                <Link href="/account" className="text-accent underline underline-offset-4">
                  Redeem it on your account
                </Link>
                .
              </p>
            ) : null}
          </>
        )}
      </div>
      <BottomNavSpace />
      <BottomNav />
    </main>
  )
}
