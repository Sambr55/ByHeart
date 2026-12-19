'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AudioButton } from '@/components/AudioButton'
import type { Campaign } from '@/content/campaigns/types'
import { activeTemplates, greetingByKey, templateById } from '@/content/campaigns/christmas-cracker'
import { ShareSheet } from './ShareSheet'
import { Crowd, Dividend, useCrowd } from './Movement'
import { Reminders } from './Challenge'
import { Bring } from './Bring'
import './cracker.css'

/**
 * MAKE A CRACKER, in under thirty seconds (2026-12-18, spec §4).
 *
 * Two taps are enough — a greeting and who it is for both start chosen — and everything else
 * is optional and folded away. The preview is the card itself, updating as you type.
 *
 * The labels teach while they ask (De, Para, Mensagem): every question in DUB is a lesson.
 * Names and the message go to the server and are never put in the link.
 */
export function CrackerMaker({
  campaign,
  refId,
  source,
  start = null,
  startGreeting = null,
}: {
  campaign: Campaign
  refId: string | null
  source: string | null
  /** The message to open on (?t=), already checked against the campaign's templates. */
  start?: string | null
  /** The greeting to open on (?g=), already checked. */
  startGreeting?: string | null
}) {
  const T = campaign.theme
  /*
    ONE PERSON OR A GROUP CHAT, FROM THE START (Sam, 2026-12-19: "where do we even show the
    WhatsApp group message?"). It used to appear only after you'd wrapped and sent a card.
    The website's group-chat button opens straight onto it.
  */
  const [mode, setMode] = useState<'one' | 'group'>(source === 'web-group' || source === 'group' ? 'group' : 'one')
  const [greeting, setGreeting] = useState(startGreeting ?? campaign.greetings[0].key)
  const [template, setTemplate] = useState(start ?? activeTemplates(campaign)[0].id)
  const [personal, setPersonal] = useState(false)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [message, setMessage] = useState('')
  const [made, setMade] = useState<{ id: string; url: string; personal: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  /*
    THE ONE JOURNEY: wrapping your greeting puts you in the 2027 challenge (the pledge, against
    the card you made), so the number exists before you send and your message can carry it;
    a share started is victory 1. Kept across "send another", so a second card is not a
    second person.
  */
  const [joined, setJoined] = useState<{ n: number | null; pt: string | null; card: string } | null>(null)
  const [sent, setSent] = useState(false)
  const crowd = useCrowd(campaign, joined?.n ?? 0)
  const M = campaign.movement.maker

  async function join(card: string) {
    try {
      const res = await fetch('/api/cracker/pledge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: card }),
      })
      const b = (await res.json()) as { ok: boolean; n?: number | null; pt?: string | null; saved?: boolean }
      if (b.ok) setJoined((j) => ({ n: b.n ?? j?.n ?? null, pt: b.pt ?? j?.pt ?? null, card }))
      return b.ok
    } catch {
      return false
    }
  }

  /* Any change after making one means the link no longer matches what is on screen. */
  useEffect(() => setMade(null), [greeting, template, from, to, message])

  /* A finished card's greeting is the one in its picture. */
  useEffect(() => {
    const tt = templateById(campaign, template)
    if (tt.look.kind === 'finished') setGreeting(tt.greeting ?? 'feliz-natal')
  }, [campaign, template])
  const g = greetingByKey(campaign, greeting)
  const t = templateById(campaign, template)
  const templates = activeTemplates(campaign)

  async function make() {
    setBusy(true)
    setNote(null)
    try {
      const res = await fetch('/api/cracker', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ campaign: campaign.id, greeting, template, from, to, message, ref: refId ?? undefined, source: source ?? undefined }),
      })
      const body = (await res.json()) as { ok: boolean; id?: string; path?: string; reason?: string; fallback?: string }
      if (body.ok && body.id && body.path) {
        setMade({ id: body.id, url: window.location.origin + body.path, personal: true })
        if (!joined) await join(body.id)
      } else if (body.fallback) {
        setNote(body.reason ?? null)
        setMade({ id: campaign.genericId, url: window.location.origin + body.fallback, personal: false })
        if (!joined) await join(campaign.genericId)
      } else {
        setNote(body.reason ?? 'That didn’t work — try again?')
      }
    } catch {
      setNote('No connection. Try again in a moment?')
    } finally {
      setBusy(false)
    }
  }

  const label = 'text-xs font-bold uppercase tracking-[0.2em]'
  const field = 'w-full rounded-2xl border border-[#d8c8a6] bg-white px-4 py-3 text-base text-[#1a2430]'

  return (
    <main className="min-h-svh bg-[#f6ecd9] text-[#1a2430]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-7 px-5 pb-16 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <header className="flex flex-col gap-2">
          <span className="text-xs font-bold tracking-[0.25em]" style={{ color: T.wrap }}>
            DUB CLUB
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight">{M.head}</h1>
          <p className="text-base leading-relaxed text-[#1a2430]/75">{M.body}</p>
          <Crowd campaign={campaign} n={crowd} tone="light" />
        </header>

        <div className="grid grid-cols-2 gap-2 rounded-full bg-[#eadfca] p-1" role="tablist" aria-label="Who is it for?">
          {(['one', 'group'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={'tap-target rounded-full px-3 py-2.5 text-sm font-bold transition ' + (mode === m ? 'bg-[#1a2430] text-white shadow' : 'text-[#1a2430]/75')}
            >
              {m === 'one' ? '💌 To one person' : '👥 To a group chat'}
            </button>
          ))}
        </div>

        {mode === 'group' ? (
          <section className="rounded-3xl bg-[#1a2430] p-4">
            <Bring campaign={campaign} refId={refId} greeting={greeting} only="group" join />
          </section>
        ) : (
        <>

        {/*
          Preview: the picture that travels with the link, drawn by the same renderer as the
          card that is sent (/cracker/card), so what you pick is what goes out.
        */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {t.look.video ? (
          /* A card that moves: plays silently here, with sound for whoever pulls the cracker. */
          <video key={t.id} src={t.look.video} poster={t.look.photo} autoPlay muted loop playsInline aria-label={'Your card: ' + t.picture} className="mx-auto w-full max-w-[19rem] rounded-3xl bg-[#e9dcc2] shadow-xl" />
        ) : t.look.kind === 'finished' && t.look.photo ? (
          /* Sam's finished cards are tall: shown whole, as big as the screen allows. */
          <img src={t.look.photo} alt={'Your card: ' + t.picture} width={740} height={1262} className="mx-auto w-full max-w-[19rem] rounded-3xl bg-[#e9dcc2] shadow-xl" />
        ) : (
        <img
          src={'/cracker/card/square.jpg?t=' + template + '&g=' + greeting}
          alt={'Your card: ' + t.picture + ' ' + g.pt}
          width={1080}
          height={1080}
          className="aspect-square w-full rounded-3xl bg-[#e9dcc2] shadow-xl"
        />
        )}

        <section className="flex flex-col gap-3">
          <p className={label} style={{ color: T.wrap }}>
            1 · Pick your card
          </p>
          {/*
            THE TEN CARDS (Sam, 2026-12-18): the Christmas card you'd actually want to send. A strip
            to swipe on a phone, each the real picture, small — and NO LABELS: "let the picture do
            the talking … it's about the user's interpretation, not what we label it". A screen
            reader hears what each picture shows (`picture`), never a mood.
          */}
          <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2" role="radiogroup" aria-label="Pick your card">
            {templates.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={template === x.id}
                aria-label={x.picture}
                onClick={() => setTemplate(x.id)}
                className="tap-target relative w-[7.5rem] shrink-0 snap-start"
              >
                {x.look.video ? (
                  <span className="absolute left-2 top-2 z-10 rounded-full bg-black/60 px-2 py-0.5 text-xs font-bold text-white" aria-hidden="true">
                    ▶ video
                  </span>
                ) : null}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={'/cracker/card/thumb.jpg?t=' + x.id + '&g=' + greeting}
                  alt=""
                  width={360}
                  height={360}
                  loading="lazy"
                  className={
                    'aspect-square w-full rounded-2xl bg-[#e9dcc2] object-cover transition ' +
                    (template === x.id ? 'ring-4 ring-[#1f5d8c] ring-offset-2 ring-offset-[#f6ecd9]' : 'opacity-90')
                  }
                />
              </button>
            ))}
          </div>
        </section>

        {/* Sam's cards have their greeting in the picture, so the picker would contradict it (review, 2026-12-19). */}
        {t.look.kind === 'finished' ? null : (
        <section className="flex flex-col gap-3">
          <p className={label} style={{ color: T.wrap }}>
            2 · The greeting
          </p>
          <div className="grid grid-cols-2 gap-3">
            {campaign.greetings.map((x) => (
              <div
                key={x.key}
                role="radio"
                aria-checked={greeting === x.key}
                tabIndex={0}
                onClick={() => setGreeting(x.key)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setGreeting(x.key)}
                className={
                  'tap-target flex cursor-pointer flex-col gap-1 rounded-2xl border-2 bg-white p-4 text-left transition ' +
                  (greeting === x.key ? 'border-[#1f5d8c] shadow-md' : 'border-transparent')
                }
              >
                <span className="flex items-center justify-between gap-2">
                  <span lang="pt-PT" className="font-display text-xl font-extrabold text-[#1f5d8c]">
                    {x.pt}
                  </span>
                  <AudioButton slug={x.slug} text={x.pt} size="sm" screenId="cracker-maker" />
                </span>
                <span className="text-sm">{x.en}</span>
              </div>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-[#1a2430]/70">{g.note}</p>
        </section>
        )}

        <section className="flex flex-col gap-3">
          {!personal ? (
            <button type="button" onClick={() => setPersonal(true)} className="self-start text-sm font-semibold underline underline-offset-4">
              + Add names or a note (optional)
            </button>
          ) : (
            <>
              <p className={label} style={{ color: T.wrap }}>
                {t.look.kind === 'finished' ? '2' : '3'} · Make it yours <span className="font-normal normal-case tracking-normal opacity-70">— optional</span>
              </p>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-semibold">
                    <span lang="pt-PT">De</span> <span className="font-normal opacity-60">· from</span>
                  </span>
                  <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={30} autoComplete="given-name" className={field} placeholder="Your name" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-semibold">
                    <span lang="pt-PT">Para</span> <span className="font-normal opacity-60">· to</span>
                  </span>
                  <input value={to} onChange={(e) => setTo(e.target.value)} maxLength={30} className={field} placeholder="Their name" />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold">
                  <span lang="pt-PT">Uma mensagem</span> <span className="font-normal opacity-60">· a message</span>
                </span>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={160} rows={3} className={field} placeholder="Something just for them" />
              </label>
              <p className="text-xs leading-relaxed text-[#1a2430]/65">
                Your name shows on the link preview, so they know who it’s from. Their name and your note show only on the cracker itself — only write what they’d be happy for us to keep for 90 days.
              </p>
            </>
          )}
        </section>

        {!made ? (
          <button
            type="button"
            onClick={make}
            disabled={busy}
            className="tap-target flex items-center justify-center rounded-full px-6 py-4 text-lg font-extrabold shadow-lg transition active:scale-95 disabled:opacity-60"
            style={{ background: T.wrap, color: '#fff' }}
          >
            {busy ? 'Wrapping it…' : joined ? 'Wrap it' : M.wrap}
          </button>
        ) : (
          <section className="ck-rise flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-md">
            <p className="font-display text-2xl font-extrabold">{M.ready}</p>
            {joined?.n && !sent ? <p className="text-base font-semibold">{M.readyIn.replace('{n}', joined.n.toLocaleString('en-GB'))}</p> : null}
            {note ? <p className="text-sm text-[#8a5a12]">{note}</p> : null}
            <ShareSheet
              url={made.url}
              cardId={made.id}
              /*
                Every card goes as the link alone (Sam, 2026-12-19): the preview is the card,
                blurred, saying tap to reveal — writing its line out would give the surprise
                away before they tap.
              */
              text=""
              subject={g.pt + ' A Portuguese Christmas cracker for you'}
              imageBase={'/x/' + made.id + '/image'}
              video={t.look.video}
              tone="light"
              onShared={() => {
                setSent(true)
                /* Back from WhatsApp, the next step is on screen rather than below the fold. */
                setTimeout(() => document.getElementById('ck-victory')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400)
              }}
            />
            <Link href={made.url.replace(window.location.origin, '')} target="_blank" className="text-center text-sm font-semibold underline underline-offset-4">
              Pull it yourself first
            </Link>
          </section>
        )}

        {sent && joined ? (
          <section id="ck-victory" className="ck-rise flex flex-col gap-4 rounded-3xl p-5 text-white shadow-md" style={{ background: '#173d2d' }}>
            <p className="font-display text-3xl font-extrabold" style={{ color: T.gold }}>
              {M.victory}
            </p>
            {joined.pt ? (
              <p lang="pt-PT" className="font-display text-2xl font-extrabold" style={{ color: T.paper }}>
                És o número {joined.pt}.
                <span lang="en" className="mt-1 block text-base font-semibold text-white/85">
                  You’re number {joined.n}. That’s your first number learnt.
                </span>
              </p>
            ) : null}
            <p className="text-base leading-relaxed text-white/85">{M.victoryBody}</p>
            <Dividend campaign={campaign} n={joined.n ?? crowd} />
            <p className="text-lg font-bold">{M.next}</p>

            <Reminders campaign={campaign} cardId={joined.card} />

            {/* Bring your people, two ways (Sam, 2026-12-19): one person, or a whole group chat. */}
            <p className="font-display text-2xl font-extrabold" style={{ color: T.gold }}>
              {campaign.movement.bring.next}
            </p>
            <p className="-mt-2 text-sm font-bold text-white/85">{campaign.movement.bring.nextSub}</p>
            <Bring
              campaign={campaign}
              refId={joined.card}
              greeting={greeting}
              onOne={() => {
                setMade(null)
                setSent(false)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          </section>
        ) : null}
        </>
        )}
      </div>
    </main>
  )
}
