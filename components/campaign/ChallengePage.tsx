'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AudioButton } from '@/components/AudioButton'
import type { Campaign } from '@/content/campaigns/types'
import { say, sayEn } from '@/content/numbers'
import { freeWindowOpen } from '@/lib/entitlements'
import { Dividend, useCrowd } from './Movement'

/** Which month of the challenge it is: -1 before 1 January 2027, 0–11 during, 12 after. */
function monthIndex(now: Date): number {
  const y = now.getFullYear()
  if (y < 2027) return -1
  if (y > 2027) return 12
  return now.getMonth()
}

export function ChallengePage({ campaign }: { campaign: Campaign }) {
  const T = campaign.theme
  const months = campaign.challenge.year
  const crowd = useCrowd(campaign)
  /* Worked out after mount, so the page doesn't disagree with itself across midnight. */
  const [i, setI] = useState<number | null>(null)
  const [tens, setTens] = useState(0)
  useEffect(() => setI(monthIndex(new Date())), [])

  const current = i === null ? null : months[Math.min(Math.max(i, 0), 11)]
  const before = i !== null && i < 0
  const jan = i !== null && i <= 0

  return (
    <main className="min-h-svh bg-[#1a1210] text-white">
      <div className="mx-auto flex w-full max-w-md flex-col gap-7 px-5 pb-16 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <header className="flex flex-col gap-2">
          <span className="text-xs font-bold tracking-[0.25em]" style={{ color: T.gold }}>
            DUB · THE 2027 CHALLENGE
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            {before ? 'It starts on 1 January.' : current ? current.m + ': ' + current.task : 'The 2027 challenge'}
          </h1>
          <p className="text-base leading-relaxed text-white/80">
            {before
              ? 'January’s challenge: count from 1 to 100 in Portuguese. Warm up now — the first ten are below.'
              : current?.detail ?? 'One little victory a month, all of us at once.'}
          </p>
        </header>

        {jan ? (
          <section className="flex flex-col gap-3 rounded-3xl p-5" style={{ background: T.paper, color: T.ink }}>
            <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: T.wrap }}>
              Um, dois, três… cem
            </p>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Which ten">
              {Array.from({ length: before ? 1 : 10 }, (_, t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tens === t}
                  onClick={() => setTens(t)}
                  className={'tap-target rounded-full px-3 py-1.5 text-sm font-bold ' + (tens === t ? 'bg-[#1f5d8c] text-white' : 'bg-[#eadfca]')}
                >
                  {t * 10 + 1}–{t * 10 + 10}
                </button>
              ))}
            </div>
            <ol className="flex flex-col divide-y divide-[#e4d6b8]">
              {Array.from({ length: 10 }, (_, k) => tens * 10 + k + 1).map((n) => (
                <li key={n} className="flex items-center justify-between gap-3 py-2">
                  <span className="w-10 text-sm font-bold opacity-60">{n}</span>
                  <span className="flex-1">
                    <span lang="pt-PT" className="block text-lg font-bold" style={{ color: '#1f5d8c' }}>
                      {say(n)}
                    </span>
                    <span className="text-xs opacity-60">{sayEn(n)}</span>
                  </span>
                  <AudioButton slug={'numero-' + n} text={say(n)} size="sm" screenId="challenge" />
                </li>
              ))}
            </ol>
            <p className="text-sm opacity-75">Say each one out loud. Ten a day and you’re at cem by the 10th.</p>
          </section>
        ) : null}

        <section className="flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: T.gold }}>
            The year
          </p>
          <ol className="flex flex-col gap-2">
            {months.map((m, k) => (
              <li
                key={m.m}
                className={'flex gap-3 rounded-2xl px-4 py-3 ' + (k === Math.max(i ?? -1, 0) ? 'bg-white/15 ring-2' : 'bg-white/5')}
                style={k === Math.max(i ?? -1, 0) ? { ['--tw-ring-color' as string]: T.gold } : undefined}
              >
                <span className="w-24 shrink-0 text-sm font-bold text-white/70">
                  {k + 1}. {m.m}
                </span>
                <span className="text-sm font-semibold">{m.task}</span>
              </li>
            ))}
          </ol>
        </section>

        <Dividend campaign={campaign} n={crowd} />

        <section className="flex flex-col gap-3 rounded-3xl bg-white/10 p-5">
          <p className="font-display text-xl font-extrabold">The rest of DUB</p>
          <p className="text-sm text-white/80">
            {freeWindowOpen()
              ? 'Every room, every level — free for everyone until 1 February. No card.'
              : 'The first two levels are free for good.'}
          </p>
          <Link href="/?s=challenge" className="tap-target flex items-center justify-center rounded-full px-6 py-3.5 text-base font-extrabold" style={{ background: T.gold, color: T.ink }}>
            Open DUB
          </Link>
          <Link href="/cracker?s=challenge" className="text-center text-sm font-semibold underline underline-offset-4">
            Send someone a Christmas cracker
          </Link>
        </section>
      </div>
    </main>
  )
}
