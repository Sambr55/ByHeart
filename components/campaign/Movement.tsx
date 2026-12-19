'use client'

import { useEffect, useState } from 'react'
import type { Campaign } from '@/content/campaigns/types'

/**
 * THE MOVEMENT, ON THE CRACKER (2026-12-18). Sam: the journey "feels like one by one rather
 * than starting a movement". So every screen carries the crowd so far, and the moment that
 * explains why the crowd matters to each of us — the DUB Dividend, the price falling for
 * everyone as more of us join.
 *
 * The count is the real one: /api/cracker/stats `pledged`, people who said count me in
 * (distinct visitors). Nothing is seeded or rounded up; before it loads, nothing is shown
 * rather than a guess. The website reads the same endpoint, so both say the same number.
 */
export function useCrowd(campaign: Campaign, bump = 0): number | null {
  const [n, setN] = useState<number | null>(null)
  useEffect(() => {
    let live = true
    fetch('/api/cracker/stats?campaign=' + encodeURIComponent(campaign.id), { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { pledged?: number } | null) => {
        if (live && j && typeof j.pledged === 'number') setN(j.pledged)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [campaign.id, bump])
  return n
}

export function Crowd({ campaign, n, tone = 'dark' }: { campaign: Campaign; n: number | null; tone?: 'dark' | 'light' }) {
  if (n === null) return null
  const T = campaign.theme
  const text = n === 0 ? campaign.movement.crowdOne : campaign.movement.crowd.replace('{n}', n.toLocaleString('en-GB'))
  return (
    <p
      className={
        'ck-rise inline-flex items-center gap-2 self-start rounded-full px-3 py-1.5 text-sm font-semibold ' +
        (tone === 'dark' ? 'bg-black/35 backdrop-blur' : 'bg-[#1a2430] text-white')
      }
      aria-live="polite"
    >
      <span className="ck-pulse h-2 w-2 rounded-full" style={{ background: T.gold }} aria-hidden="true" />
      {text}
    </p>
  )
}

/** The price today, from the live count: the start price until the first step is reached. */
export function priceNow(campaign: Campaign, n: number): number {
  const d = campaign.movement.dividend
  return [...d.steps].reverse().find((s) => n >= s.members)?.price ?? d.start
}

const eur = (x: number) => '€' + x.toFixed(2)

/**
 * THE PRICE, GOING DOWN (Sam, 2026-12-19: "let's show the price literally going down … it's
 * already down to…"). The hero is today's price: the start price struck through once a step
 * is reached, and how many more people bring the next drop. Below it the staircase.
 */
export function Dividend({ campaign, n }: { campaign: Campaign; n: number | null }) {
  const T = campaign.theme
  const d = campaign.movement.dividend
  const have = n ?? 0
  const now = priceNow(campaign, have)
  const next = d.steps.find((s) => s.members > have)
  const fmt = (x: number) => x.toLocaleString('en-GB')
  const short = (x: number) => (x >= 1000 ? x / 1000 + 'k' : String(x))
  const ladder = [{ members: 0, price: d.start }, ...d.steps]

  return (
    <div className="rounded-3xl p-5" style={{ background: T.paper, color: T.ink }}>
      <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: T.wrap }}>
        {d.eyebrow}
      </p>
      <p className="mt-1 font-display text-2xl font-extrabold leading-tight">{d.head}</p>

      <div className="mt-4 rounded-2xl px-4 py-3" style={{ background: '#1f5d8c', color: '#fff' }} aria-live="polite">
        <p className="text-xs font-bold uppercase tracking-[0.15em] opacity-80">Today’s price</p>
        <p className="mt-1 flex items-baseline gap-3">
          {now < d.start ? <span className="text-xl font-bold line-through opacity-60">{eur(d.start)}</span> : null}
          <span className="font-display text-4xl font-extrabold">{eur(now)}</span>
          <span className="text-sm opacity-85">a month</span>
        </p>
        {now < d.start ? <p className="text-sm font-semibold">Already down {eur(d.start - now)} — and falling.</p> : null}
        {n !== null && next ? (
          <p className="mt-1 text-sm">
            {fmt(have)} of us so far. <strong>{fmt(next.members - have)} more</strong> and it drops to <strong>{eur(next.price)}</strong>.
          </p>
        ) : null}
      </div>

      <p className="mt-3 text-sm leading-relaxed opacity-80">{d.body}</p>

      <ol className="mt-4 grid grid-cols-8 items-end gap-1" aria-label="Monthly price per person, by how many of us there are">
        {ladder.map((s, i) => {
          const reached = have >= s.members
          const current = s.price === now
          const h = 30 + (ladder.length - 1 - i) * 8
          return (
            <li key={s.members} className="flex flex-col items-center gap-1">
              <span
                className="flex w-full items-end justify-center rounded-t-lg pb-1 text-[11px] font-extrabold"
                style={{
                  height: h,
                  background: current ? T.gold : reached ? '#1f5d8c' : '#eadfca',
                  color: reached && !current ? '#fff' : T.ink,
                  outline: current ? '2px solid ' + T.wrap : undefined,
                }}
              >
                {s.price.toFixed(2).replace(/\.00$/, '')}
              </span>
              <span className="text-[10px] font-semibold opacity-70">{s.members ? short(s.members) : 'start'}</span>
            </li>
          )
        })}
      </ol>
      <p className="mt-1 text-center text-[11px] opacity-60">people in → € a month, each</p>
      <p className="mt-3 text-xs leading-relaxed opacity-65">{d.small}</p>
    </div>
  )
}
