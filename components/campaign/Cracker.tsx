'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AudioButton } from '@/components/AudioButton'
import { primeAudio } from '@/engine/audio'
import type { Campaign, Surprise } from '@/content/campaigns/types'
import { greetingByKey, templateById } from '@/content/campaigns/christmas-cracker'
import { CrackerLeft, CrackerRight } from './crackerShape'
import { count } from './ShareSheet'
import { Crowd, Dividend, priceNow, useCrowd } from './Movement'
import { Reminders, StartNow, Year } from './Challenge'
import { Bring } from './Bring'
import './cracker.css'

/**
 * THE CHRISTMAS CRACKER, AS THE RECIPIENT SEES IT (2026-12-18, spec §3).
 *
 *   closed   → "Pull the cracker!"           (drag the ends apart, or tap)
 *   revealed → the greeting, its meaning, a speaker, and a little surprise
 *   invite   → "This time next year…"
 *   pledge   → count me in (January's count to 100), with an optional reminder → your number
 *   buddy    → bring your people: a group chat first, then one person
 *
 * THE MOVEMENT RUNS THROUGH IT (Sam, 2026-12-18: it felt "one by one rather than starting a
 * movement"). The crowd so far is on the first screen and the pledge; the DUB Dividend — the
 * price falling for everyone as more of us join — is the reason on the invitation and the
 * reward on joining; and joining leads straight to bringing people, carrying your number.
 *   gift     → only when gifts are switched on (spec §10 builds them second)
 *   done
 *
 * No account, no download, no payment anywhere on the way: the whole thing is enjoyable by
 * somebody who never signs up. The campaign is data (content/campaigns), so January's
 * challenge is a new file and the same component.
 */

export interface CrackerCardView {
  id: string
  greeting: string
  template: string
  from: string | null
  to: string | null
  message: string | null
  generic: boolean
}

type Step = 'closed' | 'revealed' | 'invite' | 'pledge' | 'buddy' | 'gift' | 'done'

export function Cracker({ campaign, card }: { campaign: Campaign; card: CrackerCardView }) {
  const [step, setStep] = useState<Step>('closed')
  /* Your place in the count once you've joined, and a nudge to re-read the crowd after. */
  const [mine, setMine] = useState<number | null>(null)
  const crowd = useCrowd(campaign, mine ?? 0)
  const g = greetingByKey(campaign, card.greeting)
  const T = campaign.theme
  /*
    A quiet card — missing someone, someone lost — opens gently: no bang, no confetti, and
    no prices on the invitation. The words in it were chosen by somebody who means them.
  */
  const quiet = Boolean(templateById(campaign, card.template).quiet)

  /* Counted after the page is on a real screen: link-preview robots never run this. */
  useEffect(() => count(card.id, 'opened'), [card.id])
  /*
    /x/natal#challenge opens straight at the January pledge: the website's "count me in"
    buttons promise exactly that (dub-site content/campaign.ts pledgeUrl). Read after mount,
    because the server never sees the hash.
  */
  useEffect(() => {
    if (window.location.hash === '#challenge') setStep('pledge')
  }, [])
  /* Each step starts at the top, as a new screen would. */
  useEffect(() => {
    if (step !== 'closed') window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  return (
    <main className="relative min-h-svh overflow-hidden bg-[#2a1a12] text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={T.backdrop} alt="" className="pointer-events-none fixed inset-0 h-full w-full object-cover" />
      <div
        className="pointer-events-none fixed inset-0"
        style={{ background: 'linear-gradient(180deg, rgba(20,12,8,0.25) 0%, rgba(20,12,8,0.45) 45%, rgba(20,12,8,0.9) 100%)' }}
      />
      <div className="relative mx-auto flex min-h-svh w-full max-w-md flex-col px-5 pb-10 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <header className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-[0.25em]" style={{ color: T.gold }}>
            DUB CLUB
          </span>
          <SoundToggle />
        </header>

        {step === 'closed' ? (
          <Closed campaign={campaign} card={card} crowd={quiet ? null : crowd} quiet={quiet} onOpen={() => setStep('revealed')} />
        ) : null}
        {step === 'revealed' ? (
          <Revealed campaign={campaign} card={card} onNext={() => setStep('invite')} />
        ) : null}
        {step === 'invite' ? (
          <section className="ck-rise mt-auto flex flex-col gap-5 pt-24">
            {/*
              THE LINE THE CAMPAIGN HANGS ON (Sam, 2026-12-19: "this time next year needs to be
              more legible — it's important"). Big, on a dark pill so no photograph can eat it.
            */}
            <p className="self-start rounded-2xl bg-black/55 px-4 py-2 font-display text-3xl font-extrabold leading-tight backdrop-blur" style={{ color: T.gold }}>
              {campaign.invitation.eyebrow}
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-tight text-balance [text-shadow:0_2px_16px_rgba(0,0,0,0.6)]">{campaign.invitation.head}</h1>
            <p className="text-lg leading-relaxed text-white/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.7)]">{campaign.invitation.body}</p>
            {/* The action first, in the first screen (review, 2026-12-19); the why underneath. */}
            <div className="flex flex-col gap-3">
              <Link href={'/cracker?ref=' + card.id + '&s=reply'} className={primary} style={{ background: T.gold, color: T.ink }}>
                <span className="flex flex-col items-center leading-tight">
                  <span className="text-2xl font-extrabold">{card.generic || !card.from ? campaign.movement.reply.ctaFresh : campaign.movement.reply.cta}</span>
                  <span className="mt-1 text-base font-bold opacity-85">{campaign.movement.reply.ctaSub}</span>
                </span>
              </Link>
              {/* One tap counts you in — no second screen (review, 2026-12-19). */}
              <button type="button" onClick={() => setStep('pledge')} className={secondary}>
                {campaign.movement.reply.justJoin}
              </button>
              <p className="text-center text-sm leading-relaxed text-white/75 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]">{campaign.challenge.ctaNote}</p>
            </div>
            <Year campaign={campaign} />
            {quiet ? null : <Dividend campaign={campaign} n={crowd} />}
          </section>
        ) : null}
        {step === 'pledge' ? (
          <Pledge
            campaign={campaign}
            card={card}
            crowd={crowd}
            onJoined={setMine}
            onNext={() => setStep('buddy')}
          />
        ) : null}
        {step === 'buddy' ? (
          <section className="ck-rise mt-auto flex flex-col gap-5 pt-24">
            <h1 className="font-display text-4xl font-extrabold leading-tight">{campaign.movement.bring.head}</h1>
            <p className="text-lg leading-relaxed text-white/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.7)]">{campaign.movement.bring.body}</p>
            <Bring campaign={campaign} refId={card.generic ? null : card.id} greeting={card.greeting} />
            <button type="button" onClick={() => setStep(campaign.gift.enabled ? 'gift' : 'done')} className="text-sm font-semibold text-white/70 underline underline-offset-4">
              {campaign.gift.enabled ? 'Next' : 'Done for now'}
            </button>
          </section>
        ) : null}
        {step === 'gift' ? (
          <section className="ck-rise mt-auto flex flex-col gap-5 pt-24">
            <p className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: T.gold }}>
              Optional
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-tight">{campaign.gift.head}</h1>
            <p className="text-lg leading-relaxed text-white/85">{campaign.gift.body}</p>
            <button type="button" onClick={() => setStep('done')} className={secondary}>
              No thanks
            </button>
          </section>
        ) : null}
        {step === 'done' ? (
          <section className="ck-rise mt-auto flex flex-col gap-5 pt-24">
            <p lang="pt-PT" className="font-display text-5xl font-extrabold" style={{ color: T.paper }}>
              {g.pt}
            </p>
            <h1 className="text-2xl font-bold leading-snug">{campaign.challenge.done}</h1>
            <p className="text-base leading-relaxed text-white/80">
              {campaign.challenge.start.head} {campaign.challenge.start.body}
            </p>
            <div className="mt-2 flex flex-col gap-3">
              <Link href="/challenge?s=cracker" className={primary} style={{ background: T.gold, color: T.ink }}>
                Start learning now
              </Link>
              <Link href={'/cracker?ref=' + card.id} className={secondary}>
                Send another
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  )
}

const primary =
  'tap-target flex items-center justify-center rounded-full px-6 py-4 text-lg font-extrabold shadow-lg shadow-black/30 transition active:scale-95'
const secondary =
  'tap-target flex items-center justify-center rounded-full border border-white/40 px-6 py-3.5 text-base font-semibold text-white transition active:scale-95'

/* ── Screen 1: the unopened cracker ─────────────────────────────────────────────────── */

const PULL_AT = 90

function Closed({
  campaign,
  card,
  crowd,
  quiet,
  onOpen,
}: {
  campaign: Campaign
  card: CrackerCardView
  crowd: number | null
  quiet: boolean
  onOpen: () => void
}) {
  const T = campaign.theme
  const [phase, setPhase] = useState<'idle' | 'tug' | 'bang'>('idle')
  const [drag, setDrag] = useState(0)
  const from = useRef<number | null>(null)
  const fired = useRef(false)

  const bang = () => {
    if (fired.current) return
    fired.current = true
    primeAudio()
    if (!quiet) {
      pop()
      try {
        navigator.vibrate?.(40)
      } catch {
        /* No vibration motor, or not allowed. */
      }
    }
    setDrag(0)
    setPhase('bang')
    count(card.id, 'pulled')
    setTimeout(onOpen, reduced() || quiet ? 250 : 900)
  }

  const pull = () => {
    if (phase !== 'idle') return
    primeAudio()
    if (reduced() || quiet) return bang()
    setPhase('tug')
    setTimeout(bang, 520)
  }

  const R = campaign.reveal
  const intro = quiet
    ? card.from
      ? R.quietIntroFrom.replace('{from}', card.from)
      : R.quietIntro
    : card.from
      ? R.introFrom.replace('{from}', card.from)
      : R.intro

  return (
    <section className="mt-auto flex flex-col items-center gap-8 pt-16 text-center">
      <div className="ck-rise flex flex-col items-center gap-3">
        {quiet ? null : <p className="rounded-full bg-black/40 px-3 py-1.5 text-sm font-semibold text-white/90 backdrop-blur">{campaign.reveal.about}</p>}
        {card.to ? <p className="text-base font-semibold text-white/80">For {card.to}</p> : null}
        <h1 className="font-display text-3xl font-extrabold leading-tight text-balance">{intro}</h1>
      </div>

      <div
        className={'ck-stage relative w-full ' + (phase === 'tug' ? 'ck-tug ' : '') + (phase === 'bang' ? 'ck-open ' : '') + (from.current !== null ? 'ck-dragging' : '')}
        onPointerDown={(e) => {
          if (phase !== 'idle') return
          from.current = e.clientX
          ;e.currentTarget.setPointerCapture?.(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (from.current === null) return
          const d = Math.max(0, Math.abs(e.clientX - from.current))
          setDrag(d)
          if (d > PULL_AT) {
            from.current = null
            bang()
          }
        }}
        onPointerUp={() => {
          if (from.current === null) return
          const wasDrag = drag > 8
          from.current = null
          setDrag(0)
          if (!wasDrag) pull()
        }}
        onPointerCancel={() => {
          from.current = null
          setDrag(0)
        }}
        role="button"
        tabIndex={0}
        aria-label={quiet ? R.quietCta : R.cta}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            pull()
          }
        }}
      >
        <svg viewBox="-40 -20 480 180" className={'w-full overflow-visible ' + (phase === 'idle' && !drag ? 'ck-bob' : '')} aria-hidden="true">
          <circle className="ck-flash" cx="200" cy="70" r="70" fill={T.gold} style={{ transformOrigin: '200px 70px' }} />
          <g className="ck-half ck-left" style={drag ? { transform: `translateX(${-drag / 2}px) rotate(${-drag / 30}deg)` } : undefined}>
            <CrackerLeft wrap={T.wrap} gold={T.gold} paper={T.paper} />
          </g>
          <g className="ck-half ck-right" style={drag ? { transform: `translateX(${drag / 2}px) rotate(${drag / 30}deg)` } : undefined}>
            <CrackerRight wrap={T.wrap} gold={T.gold} paper={T.paper} />
          </g>
        </svg>
        {phase === 'bang' && !quiet ? <Confetti colours={[T.gold, T.paper, T.wrap, '#7fb3da']} /> : null}
      </div>

      <div className="flex w-full flex-col items-center gap-3">
        <button
          type="button"
          onClick={pull}
          disabled={phase !== 'idle'}
          className={primary + ' w-full'}
          style={{ background: T.gold, color: T.ink }}
        >
          {quiet ? R.quietCta : R.cta}
        </button>
        {quiet ? null : <p className="text-sm text-white/70">or grab both ends and pull</p>}
      </div>
    </section>
  )
}

function Confetti({ colours }: { colours: string[] }) {
  /* Fixed positions rather than random ones: the same burst every time, and nothing to disagree about on hydration. */
  const bits = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2
    const r = 110 + ((i * 37) % 90)
    return { dx: Math.cos(a) * r, dy: Math.sin(a) * r - 40, rot: (i * 53) % 360, c: colours[i % colours.length] }
  })
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className="ck-bit"
          style={{ background: b.c, ['--dx' as string]: b.dx + 'px', ['--dy' as string]: b.dy + 'px', ['--r' as string]: b.rot + 'deg' }}
        />
      ))}
    </div>
  )
}

/* ── Screen 2: the reveal ──────────────────────────────────────────────────────────── */

function Revealed({ campaign, card, onNext }: { campaign: Campaign; card: CrackerCardView; onNext: () => void }) {
  const T = campaign.theme
  const g = greetingByKey(campaign, card.greeting)
  /* Picked when the cracker opens, so each pull can find something different. */
  const [surprise] = useState<Surprise>(() => campaign.surprises[Math.floor(Math.random() * campaign.surprises.length)])
  const [forgot, setForgot] = useState(false)
  const forget = async () => {
    if (!window.confirm('Delete the names and note on this card? This can’t be undone.')) return
    const res = await fetch('/api/cracker/forget', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: card.id }) }).catch(() => null)
    if (res?.ok) setForgot(true)
  }
  const heard = useRef(false)
  const pronounced = () => {
    if (heard.current) return
    heard.current = true
    count(card.id, 'pronounced')
  }

  const t = templateById(campaign, card.template)

  return (
    <section className="mt-auto flex flex-col gap-5 pt-10">
      {/* One of Sam's finished cards: the card itself comes out of the cracker first. */}
      {t.look.video ? (
        <RevealVideo src={t.look.video} poster={t.look.photo} label={t.picture} />
      ) : t.look.kind === 'finished' && t.look.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={t.look.photo} alt={t.picture + ' “' + t.headline + '”'} width={740} height={1262} className="ck-slip mx-auto w-full max-w-xs rounded-2xl shadow-2xl shadow-black/50" />
      ) : null}
      <div className="ck-slip rounded-3xl p-6 shadow-2xl shadow-black/40" style={{ background: T.paper, color: T.ink }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: T.wrap }}>
          Inside your cracker
        </p>
        <p lang="pt-PT" className="mt-3 font-display text-5xl font-extrabold leading-none" style={{ color: '#1f5d8c' }}>
          {g.pt}
        </p>
        <p className="mt-2 text-xl font-semibold">{g.en}</p>
        <p className="mt-3 text-sm leading-relaxed opacity-75">{g.note}</p>
        {/* The speaker sits with the instruction (Sam, 2026-12-19): listen, then say it. */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: '#f1e4c8' }} onClickCapture={pronounced}>
          <AudioButton slug={g.slug} text={g.pt} screenId="cracker" />
          <p className="text-base font-semibold">{campaign.reveal.sayItAloud}</p>
        </div>
        {card.message && !forgot ? (
          <div className="mt-5 border-t pt-4" style={{ borderColor: '#e4d6b8' }}>
            <p className="text-lg leading-relaxed">“{card.message}”</p>
            {card.from ? <p className="mt-1 text-sm font-semibold opacity-70">— {card.from}</p> : null}
          </div>
        ) : null}
        {/*
          THE RECIPIENT'S SAY (2026-12-19, Sam agreed): their name and the note are about them,
          so they can wipe both — and the sender's name — now, rather than waiting the 90 days.
        */}
        {!card.generic && (card.message || card.from || card.to) ? (
          forgot ? (
            <p className="mt-4 text-xs opacity-60">Deleted — the names and note on this card are gone.</p>
          ) : (
            <button type="button" onClick={forget} className="mt-4 text-xs font-semibold underline underline-offset-4 opacity-60">
              Delete the names and note on this card
            </button>
          )
        ) : null}
      </div>

      <div className="ck-rise rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur" style={{ animationDelay: '600ms' }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: T.gold }}>
          🎁 And a little extra
        </p>
        <div className="mt-2 flex items-center justify-between gap-4" onClickCapture={pronounced}>
          <div>
            <p lang="pt-PT" className="text-2xl font-bold" style={{ color: T.paper }}>
              {surprise.pt}
            </p>
            <p className="text-sm text-white/75">{surprise.en}</p>
          </div>
          <AudioButton slug={surprise.slug} text={surprise.pt} size="sm" screenId="cracker" />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-white/85">{surprise.fact}</p>
      </div>

      <button type="button" onClick={onNext} className={primary + ' ck-rise'} style={{ background: T.gold, color: T.ink, animationDelay: '900ms' }}>
        What’s next?
      </button>
    </section>
  )
}

/* ── Screen 4: the January challenge ──────────────────────────────────────────────── */

function Pledge({
  campaign,
  card,
  crowd,
  onJoined,
  onNext,
}: {
  campaign: Campaign
  card: CrackerCardView
  crowd: number | null
  onJoined: (n: number) => void
  onNext: () => void
}) {
  const T = campaign.theme
  const ch = campaign.challenge
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ n: number | null; pt: string | null } | null>(null)

  async function submit() {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/cracker/pledge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: card.id }),
      })
      const body = (await res.json()) as { ok: boolean; n?: number | null; pt?: string | null; reason?: string }
      if (!body.ok) setError(body.reason ?? 'That didn’t work — try again?')
      else {
        setDone({ n: body.n ?? null, pt: body.pt ?? null })
        if (body.n) onJoined(body.n)
      }
    } catch {
      setError('No connection. Try again in a moment?')
    } finally {
      setBusy(false)
    }
  }

  /* One tap from the invitation counts you in: no second "Count me in" screen. */
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    void submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!done && !error) {
    return (
      <section className="ck-rise mt-auto flex flex-col items-center gap-3 pt-24 text-center">
        <p lang="pt-PT" className="font-display text-5xl font-extrabold" style={{ color: T.paper }}>
          {ch.lesson.pt}
        </p>
        <p className="text-lg text-white/80">Counting you in…</p>
      </section>
    )
  }

  if (done) {
    const have = done.n ?? crowd ?? 0
    const next = campaign.movement.dividend.steps.find((x) => x.members > have)
    return (
      <section className="ck-rise mt-auto flex flex-col gap-5 pt-24">
        <p lang="pt-PT" className="font-display text-5xl font-extrabold" style={{ color: T.paper }}>
          {ch.lesson.pt}
        </p>
        <p className="-mt-3 text-base text-white/80">{ch.lesson.en}</p>
        {done.pt ? (
          <div className="rounded-3xl p-5" style={{ background: T.paper, color: T.ink }}>
            <div className="flex items-center justify-between gap-4">
              <p lang="pt-PT" className="text-2xl font-bold" style={{ color: '#1f5d8c' }}>
                És o número {done.pt}.
              </p>
              <AudioButton slug={'es-o-numero-' + done.n} text={'És o número ' + done.pt} size="sm" screenId="cracker" />
            </div>
            <p className="mt-1 text-base">You’re number {done.n}. That’s your first number learnt.</p>
          </div>
        ) : (
          <p className="text-xl font-semibold">You’re in{done.n ? ' — number ' + done.n.toLocaleString('en-GB') : ''}.</p>
        )}
        <p className="text-lg font-semibold">
          {campaign.movement.joined.body}
          {next ? ' ' + (next.members - have).toLocaleString('en-GB') + ' more and it’s €' + next.price.toFixed(2) + ' a month — down from €' + priceNow(campaign, have).toFixed(2) + '.' : ''}
        </p>
        <Reminders campaign={campaign} cardId={card.id} />
        <button type="button" onClick={onNext} className={primary} style={{ background: T.gold, color: T.ink }}>
          {/* Two lines, like Send one back (Sam, 2026-12-19): the ask, then why it pays. */}
          <span className="flex flex-col items-center leading-tight">
            <span className="text-2xl font-extrabold">{campaign.movement.bring.next}</span>
            <span className="mt-1 text-sm font-bold opacity-85">{campaign.movement.bring.nextSub}</span>
          </span>
        </button>
      </section>
    )
  }

  return (
    <section className="ck-rise mt-auto flex flex-col gap-5 pt-16">
      <Crowd campaign={campaign} n={crowd} />
      <h1 className="font-display text-4xl font-extrabold leading-tight text-balance">{ch.head}</h1>
      <p className="text-lg leading-relaxed text-white/85">{ch.body}</p>

      <div className="rounded-3xl p-5" style={{ background: T.paper, color: T.ink }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: T.wrap }}>
          Conta comigo
        </p>
        <div className="mt-2 flex items-center justify-between gap-4">
          <p lang="pt-PT" className="font-display text-3xl font-extrabold" style={{ color: '#1f5d8c' }}>
            {ch.lesson.pt}
          </p>
          <AudioButton slug={ch.lesson.slug} text={ch.lesson.pt} size="sm" screenId="cracker" />
        </div>
        <p className="mt-1 text-base">{ch.lesson.en}</p>

      </div>

      {error ? <p className="text-sm font-semibold text-[#ffd2c4]">{error}</p> : null}
      <button
        type="button"
        onClick={submit}
        disabled={busy}
        className={primary + ' flex-col gap-0 disabled:opacity-60'}
        style={{ background: T.gold, color: T.ink }}
      >
        <span>{busy ? '…' : ch.cta}</span>
        <span lang="pt-PT" className="text-sm font-semibold opacity-75">
          {ch.lesson.pt}
        </span>
      </button>
      <p className="-mt-2 text-center text-sm leading-relaxed text-white/75">{ch.ctaNote}</p>
    </section>
  )
}

/* ── Sound ───────────────────────────────────────────────────────────────────────── */

const SOUND_KEY = 'dub.cracker.sound'

function soundOn(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}

function reduced(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/**
 * The bang, synthesised rather than downloaded: a short burst of noise through a band-pass.
 * Web Audio follows the phone's ring/silent switch on iPhone, so a phone on silent stays
 * silent; and the toggle in the corner turns it off for good on this device.
 */
function pop() {
  if (!soundOn()) return
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    const len = Math.floor(ctx.sampleRate * 0.35)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4)
    const src = ctx.createBufferSource()
    src.buffer = buf
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 1400
    band.Q.value = 0.7
    const gain = ctx.createGain()
    gain.gain.value = 0.6
    src.connect(band).connect(gain).connect(ctx.destination)
    src.start()
    src.onended = () => void ctx.close()
  } catch {
    /* No Web Audio: a silent bang is still a bang. */
  }
}

function SoundToggle() {
  const [on, setOn] = useState(true)
  useEffect(() => setOn(soundOn()), [])
  return (
    <button
      type="button"
      onClick={() => {
        const next = !on
        setOn(next)
        try {
          window.localStorage.setItem(SOUND_KEY, next ? 'on' : 'off')
        } catch {
          /* Lasts as long as the page, then. */
        }
      }}
      aria-label={on ? 'Turn the bang off' : 'Turn the bang on'}
      className="tap-target flex h-10 w-10 items-center justify-center rounded-full bg-black/25 text-lg backdrop-blur"
    >
      {on ? '🔊' : '🔇'}
    </button>
  )
}

/**
 * A card that moves (2026-12-19). It starts playing silently as the cracker opens (a browser
 * won't play sound until the person taps), with a big "tap for sound" on top; tapping plays it
 * again from the start with sound.
 */
function RevealVideo({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [sound, setSound] = useState(false)
  return (
    <div className="ck-slip relative mx-auto w-full max-w-xs">
      <video ref={ref} src={src} poster={poster} autoPlay muted={!sound} loop={!sound} playsInline controls={sound} aria-label={label} className="w-full rounded-2xl shadow-2xl shadow-black/50" />
      {sound ? null : (
        <button
          type="button"
          onClick={() => {
            const v = ref.current
            if (!v) return
            setSound(true)
            v.muted = false
            v.loop = false
            v.currentTime = 0
            void v.play().catch(() => {})
          }}
          className="absolute inset-x-0 bottom-4 mx-auto w-max rounded-full bg-black/70 px-4 py-2 text-sm font-bold text-white backdrop-blur"
        >
          🔊 Tap for sound
        </button>
      )}
    </div>
  )
}
