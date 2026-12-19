'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Campaign } from '@/content/campaigns/types'

/**
 * THE 2027 CHALLENGE, SPELT OUT (Sam, 2026-12-19: "we are not clear what the 2027 challenge
 * is. We only talk about counting to 100 in January. That should be a carousel that lists
 * out the 12 months").
 *
 * A strip to swipe: December's (the greeting) first and ticked, then the twelve.
 */
export function Year({ campaign, tone = 'dark' }: { campaign: Campaign; tone?: 'dark' | 'light' }) {
  const T = campaign.theme
  const months = campaign.challenge.year
  const card = tone === 'dark' ? 'bg-white/10 text-white border border-white/15' : 'bg-white text-[#1a2430] shadow-sm'
  return (
    <div className="flex flex-col gap-2">
      <p className={'self-start text-xs font-bold uppercase tracking-[0.2em] ' + (tone === 'dark' ? 'rounded-full bg-black/55 px-3 py-1.5 backdrop-blur' : '')} style={{ color: tone === 'dark' ? T.gold : T.wrap }}>
        The 2027 challenge · 12 little victories
      </p>
      <ol className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2" aria-label="The 2027 challenge, month by month">
        <li className={'flex w-40 shrink-0 snap-start flex-col gap-1 rounded-2xl p-4 ' + card}>
          <span className="text-xs font-bold uppercase tracking-[0.15em] opacity-70">Now · the warm-up</span>
          <span className="text-base font-bold leading-snug">Send a Christmas greeting.</span>
        </li>
        {months.map((x, i) => (
          <li
            key={x.m}
            className={'flex w-40 shrink-0 snap-start flex-col gap-1 rounded-2xl p-4 ' + card}
            style={i === 0 ? { outline: '2px solid ' + T.gold, outlineOffset: -2 } : undefined}
          >
            <span className="text-xs font-bold uppercase tracking-[0.15em] opacity-70">
              {x.m}
              {' · ' + (i + 1)}
            </span>
            <span className="text-base font-bold leading-snug">{x.task}</span>
            {x.detail ? <span className="text-xs leading-snug opacity-75">{x.detail}</span> : null}
          </li>
        ))}
      </ol>
    </div>
  )
}

/**
 * HOW TO BE NUDGED (Sam, 2026-12-19: monthly emails, add to calendar, phone notifications).
 * Each one is its own opt-in, none is ticked for you, and the words next to the email box are
 * stored with the address (the consent that was given, word for word).
 */
export function Reminders({ campaign, cardId, tone = 'dark' }: { campaign: Campaign; cardId: string; tone?: 'dark' | 'light' }) {
  const T = campaign.theme
  const R = campaign.challenge.reminders
  const [email, setEmail] = useState('')
  const [mail, setMail] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [cal, setCal] = useState(false)
  const [push, setPush] = useState<'unsupported' | 'idle' | 'busy' | 'on' | 'blocked'>('unsupported')

  useEffect(() => {
    // Web push needs a service worker and a key; on an iPhone, only once DUB is on the home screen.
    const ok =
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window &&
      Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY)
    if (ok) setPush(Notification.permission === 'denied' ? 'blocked' : 'idle')
  }, [])

  const valid = /^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(email.trim())

  async function saveEmail() {
    setMail('busy')
    setError(null)
    try {
      const res = await fetch('/api/cracker/pledge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: cardId, email: email.trim(), monthly: true, consent: R.email.consent }),
      })
      const b = (await res.json()) as { ok: boolean; reason?: string }
      if (b.ok) setMail('saved')
      else {
        setMail('error')
        setError(b.reason ?? 'That didn’t work — try again?')
      }
    } catch {
      setMail('error')
      setError('No connection. Try again in a moment?')
    }
  }

  async function turnOnPush() {
    setPush('busy')
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') return setPush('blocked')
      const reg = await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) as BufferSource }))
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...sub.toJSON(), time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone, purpose: 'challenge' }),
      })
      setPush(res.ok ? 'on' : 'idle')
    } catch {
      setPush('idle')
    }
  }

  const box = tone === 'dark' ? 'bg-white/10 text-white' : 'bg-white text-[#1a2430] shadow-sm'
  const small = tone === 'dark' ? 'text-white/70' : 'text-[#1a2430]/70'
  const option =
    'tap-target flex w-full items-center justify-center rounded-full px-5 py-3 text-base font-bold transition active:scale-95 disabled:opacity-50 ' +
    (tone === 'dark' ? 'border border-white/40 text-white' : 'border border-[#1a2430]/25 text-[#1a2430]')

  return (
    <div className={'flex flex-col gap-4 rounded-3xl p-5 ' + box}>
      <div>
        <p className="font-display text-xl font-extrabold">{R.head}</p>
        <p className={'mt-1 text-sm ' + small}>{R.body}</p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold">{R.email.label}</p>
        {mail === 'saved' ? (
          <p className="font-semibold" style={{ color: tone === 'dark' ? T.gold : '#1f5d8c' }}>
            {R.email.saved}
          </p>
        ) : (
          <>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-label="Your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@exemplo.pt"
              className="rounded-2xl border border-[#d8c8a6] bg-white px-4 py-3 text-base text-[#1a2430]"
            />
            <p className={'text-xs leading-relaxed ' + small}>{R.email.consent}</p>
            {error ? <p className="text-sm font-semibold text-[#c0392b]">{error}</p> : null}
            <button
              type="button"
              disabled={!valid || mail === 'busy'}
              onClick={saveEmail}
              className="tap-target rounded-full px-5 py-3 font-bold disabled:opacity-50"
              style={{ background: T.gold, color: T.ink }}
            >
              {mail === 'busy' ? '…' : R.email.button}
            </button>
          </>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <a href="/api/cracker/calendar" download="dub-2027-challenge.ics" onClick={() => setCal(true)} className={option}>
          📅 {R.calendar.label}
        </a>
        {cal ? <p className={'text-xs ' + small}>{R.calendar.done}</p> : null}
      </div>

      {push === 'unsupported' ? null : (
        <div className="flex flex-col gap-2">
          {push === 'on' ? (
            <p className="font-semibold" style={{ color: tone === 'dark' ? T.gold : '#1f5d8c' }}>
              {R.push.done}
            </p>
          ) : push === 'blocked' ? (
            <p className={'text-sm ' + small}>{R.push.blocked}</p>
          ) : (
            <button type="button" onClick={turnOnPush} disabled={push === 'busy'} className={option}>
              🔔 {R.push.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Start using DUB now, free until February. */
export function StartNow({ campaign, tone = 'dark' }: { campaign: Campaign; tone?: 'dark' | 'light' }) {
  const T = campaign.theme
  const S = campaign.challenge.start
  return (
    <div className={'flex flex-col gap-3 rounded-3xl p-5 ' + (tone === 'dark' ? 'bg-black/30 text-white' : 'bg-[#1a2430] text-white')}>
      <p className="font-display text-xl font-extrabold">{S.head}</p>
      <p className="text-sm text-white/80">{S.body}</p>
      <Link href="/challenge?s=cracker" className="tap-target flex items-center justify-center rounded-full px-6 py-3.5 text-base font-extrabold transition active:scale-95" style={{ background: T.gold, color: T.ink }}>
        {S.cta}
      </Link>
    </div>
  )
}

function b64(base64: string): Uint8Array {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(padded)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}
