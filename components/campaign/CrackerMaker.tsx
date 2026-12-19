'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AudioButton } from '@/components/AudioButton'
import type { Campaign } from '@/content/campaigns/types'
import { greetingByKey, messageLines, templateById } from '@/content/campaigns/christmas-cracker'
import { ShareSheet } from './ShareSheet'
import { Crowd, Dividend, useCrowd } from './Movement'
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
  const [greeting, setGreeting] = useState(startGreeting ?? campaign.greetings[0].key)
  const [template, setTemplate] = useState(start ?? campaign.templates[0].id)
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
  const [remind, setRemind] = useState(false)
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)
  const crowd = useCrowd(campaign, joined?.n ?? 0)
  const M = campaign.movement.maker

  async function join(card: string, withEmail = '') {
    try {
      const res = await fetch('/api/cracker/pledge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: card, email: withEmail }),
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

  const g = greetingByKey(campaign, greeting)
  const t = templateById(campaign, template)
  const lines = messageLines(campaign, template, greeting)
  const templates = campaign.templates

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

        {/*
          Preview: the picture that travels with the link, drawn by the same renderer as the
          card that is sent (/cracker/card), so what you pick is what goes out.
        */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {t.look.kind === 'finished' && t.look.photo ? (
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
                className="tap-target w-[7.5rem] shrink-0 snap-start"
              >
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
          <div className="rounded-2xl bg-white p-4 text-base leading-relaxed shadow-sm">
            {lines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
        </section>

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

        <section className="flex flex-col gap-3">
          {!personal ? (
            <button type="button" onClick={() => setPersonal(true)} className="self-start text-sm font-semibold underline underline-offset-4">
              + Add names or a note (optional)
            </button>
          ) : (
            <>
              <p className={label} style={{ color: T.wrap }}>
                3 · Make it yours <span className="font-normal normal-case tracking-normal opacity-70">— optional</span>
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
                Your name shows on the link preview, so they know who it’s from. Their name and your note show only on the cracker itself.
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
              text={
                /*
                  Sam's finished cards go as the link alone (Sam, 2026-12-19): the preview is
                  the card, blurred, saying tap to reveal — writing its line out would give the
                  surprise away before they tap.
                */
                t.look.kind === 'finished'
                  ? ''
                  : lines.join('\n') +
                '\n\n' +
                (t.close
                  ? t.close
                  : joined?.n
                    ? campaign.movement.shareLine.replace('{n}', joined.n.toLocaleString('en-GB'))
                    : 'Pull your cracker:')
              }
              subject={g.pt + ' A Portuguese Christmas cracker for you'}
              imageBase={'/x/' + made.id + '/image'}
              tone="light"
              onShared={() => setSent(true)}
            />
            <Link href={made.url.replace(window.location.origin, '')} target="_blank" className="text-center text-sm font-semibold underline underline-offset-4">
              Pull it yourself first
            </Link>
          </section>
        )}

        {sent && joined ? (
          <section className="ck-rise flex flex-col gap-4 rounded-3xl p-5 text-white shadow-md" style={{ background: '#173d2d' }}>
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

            {saved ? (
              <p className="font-semibold" style={{ color: T.gold }}>{M.remindSaved}</p>
            ) : (
              <div className="flex flex-col gap-2 rounded-2xl bg-white/10 p-4">
                <label className="flex items-start gap-3 text-base">
                  <input type="checkbox" checked={remind} onChange={(e) => setRemind(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#e0b04f]" />
                  <span>{M.remindAsk}</span>
                </label>
                {remind ? (
                  <>
                    <input
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      aria-label="Your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nome@exemplo.pt"
                      className="rounded-2xl border px-4 py-3 text-base text-[#1a2430]"
                    />
                    <p className="text-xs leading-relaxed text-white/70">{M.remindConsent}</p>
                    <button
                      type="button"
                      disabled={!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(email.trim())}
                      onClick={async () => setSaved(await join(joined.card, email.trim()))}
                      className="tap-target rounded-full px-5 py-3 font-bold disabled:opacity-50"
                      style={{ background: T.gold, color: T.ink }}
                    >
                      Remind me
                    </button>
                  </>
                ) : null}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setTemplate('groups')
                setSent(false)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="tap-target rounded-full px-6 py-4 text-lg font-extrabold"
              style={{ background: T.gold, color: T.ink }}
            >
              {M.group}
            </button>
            <button
              type="button"
              onClick={() => {
                setMade(null)
                setSent(false)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="text-sm font-semibold text-white/80 underline underline-offset-4"
            >
              {M.again}
            </button>
          </section>
        ) : null}
      </div>
    </main>
  )
}
