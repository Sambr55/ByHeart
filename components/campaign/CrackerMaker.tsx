'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AudioButton } from '@/components/AudioButton'
import type { Campaign } from '@/content/campaigns/types'
import { greetingByKey, messageLines, templateById } from '@/content/campaigns/christmas-cracker'
import { CrackerLeft, CrackerRight } from './crackerShape'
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
  const [template, setTemplate] = useState(start ?? 'everyone')
  // A starting message outside the first six opens the full list, so it shows as picked.
  const [more, setMore] = useState(Boolean(start && !campaign.templates.find((x) => x.id === start)?.core))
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
  const templates = more ? campaign.templates : campaign.templates.filter((x) => x.core)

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

        {/* Preview: the picture that travels with the link. */}
        <Preview campaign={campaign} greeting={g.pt} headline={t.headline} />

        <section className="flex flex-col gap-3">
          <p className={label} style={{ color: T.wrap }}>
            1 · The greeting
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
          <p className={label} style={{ color: T.wrap }}>
            2 · Who’s it for?
          </p>
          <div className="flex flex-wrap gap-2">
            {templates.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={template === x.id}
                onClick={() => setTemplate(x.id)}
                className={
                  'tap-target rounded-full border px-4 py-2.5 text-sm font-semibold transition ' +
                  (template === x.id ? 'border-[#1f5d8c] bg-[#1f5d8c] text-white' : 'border-[#d8c8a6] bg-white')
                }
              >
                {x.audience}
              </button>
            ))}
            {!more ? (
              <button type="button" onClick={() => setMore(true)} className="tap-target rounded-full px-3 py-2.5 text-sm font-semibold underline underline-offset-4">
                More…
              </button>
            ) : null}
          </div>
          <div className="rounded-2xl bg-white p-4 text-base leading-relaxed shadow-sm">
            {lines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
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
                Names and your note show only on the cracker itself — never in the link, and never in the picture.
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
                lines.join('\n') +
                '\n\n' +
                (joined?.n ? campaign.movement.shareLine.replace('{n}', joined.n.toLocaleString('en-GB')) : 'Pull your cracker:')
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

function Preview({ campaign, greeting, headline }: { campaign: Campaign; greeting: string; headline: string }) {
  const T = campaign.theme
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-3xl shadow-xl" aria-label="Preview of the picture">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={T.backdrop} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(20,12,8,0.15) 0%, rgba(20,12,8,0.35) 40%, rgba(20,12,8,0.88) 100%)' }} />
      <div className="absolute inset-0 flex flex-col items-center justify-end p-6 text-center text-white">
        <svg viewBox="0 0 400 140" className="mb-auto mt-8 w-[70%]" aria-hidden="true">
          <g transform="rotate(-8 200 70)">
            <CrackerLeft wrap={T.wrap} gold={T.gold} paper={T.paper} />
            <CrackerRight wrap={T.wrap} gold={T.gold} paper={T.paper} />
          </g>
        </svg>
        <span className="text-[10px] font-bold tracking-[0.25em]" style={{ color: T.gold }}>
          DUB CLUB
        </span>
        <span lang="pt-PT" className="font-display mt-1 text-5xl font-extrabold leading-none" style={{ color: T.paper }}>
          {greeting}
        </span>
        <span className="mt-3 text-lg font-bold leading-snug">{headline}</span>
      </div>
    </div>
  )
}
