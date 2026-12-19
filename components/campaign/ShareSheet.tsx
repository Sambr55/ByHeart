'use client'

import { useEffect, useState } from 'react'

/**
 * Count one step of the cracker funnel. Fire and forget: counting must never slow a tap down,
 * and `keepalive` lets a share that leaves the page (WhatsApp, mail) still be counted.
 */
export function count(id: string, event: string, detail?: string) {
  try {
    const source = new URLSearchParams(window.location.search).get('s') ?? undefined
    void fetch('/api/cracker/event', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, event, detail, source }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* Counting is never worth an error on somebody's screen. */
  }
}

type Channel = 'whatsapp' | 'email' | 'native' | 'copy' | 'image'

/**
 * WHERE A CRACKER GOES (spec §7). WhatsApp and email first because the brief names them;
 * the phone's own share sheet when it has one; a link to copy always. Each button only says
 * a share was STARTED — nothing here can know whether it arrived, so nothing claims it did.
 *
 * `mint` is called on the first tap when the card does not exist yet (the buddy invitation
 * makes its card only when somebody actually goes to send it), and its URL is used from then on.
 */
export function ShareSheet({
  url,
  mint,
  text,
  subject,
  cardId,
  imageBase,
  video,
  preview,
  tone = 'dark',
  onShared,
}: {
  url?: string
  mint?: () => Promise<{ url: string; id: string } | null>
  text: string
  subject: string
  cardId?: string
  /** /x/<id>/image — the social images, when there is a card to draw. */
  imageBase?: string
  /** A card that moves: offer the video itself, for Instagram and anywhere a link isn't enough. */
  video?: string
  /** A message preview: drawn as a WhatsApp bubble with the WhatsApp button inside it. */
  preview?: React.ReactNode
  tone?: 'dark' | 'light'
  /** A share was started (any channel): the maker uses it to say "victory 1 done". */
  onShared?: (channel: string) => void
}) {
  const [copied, setCopied] = useState(false)
  const [made, setMade] = useState<{ url: string; id: string } | null>(url && cardId ? { url, id: cardId } : null)
  const [busy, setBusy] = useState(false)
  /* Read after mount: the server cannot know the phone has a share sheet, and guessing is a hydration mismatch. */
  const [canNative, setCanNative] = useState(false)
  useEffect(() => setCanNative(typeof navigator.share === 'function'), [])

  async function target(): Promise<{ url: string; id: string } | null> {
    if (made) return made
    if (!mint) return null
    setBusy(true)
    const m = await mint()
    setBusy(false)
    if (m) setMade(m)
    return m
  }

  /*
    WhatsApp opens in a new window from a URL. A popup has to be opened inside the
    tap, so when the card still has to be minted a blank window is opened first and pointed
    at the right place once the link exists.
  */
  async function go(channel: Channel) {
    const pending = channel === 'whatsapp' && !made ? window.open('', '_blank') : null
    const t = await target()
    if (!t) {
      pending?.close()
      return
    }
    count(t.id, 'share_initiated', channel)
    onShared?.(channel)
    const full = text ? text + '\n\n' + t.url : t.url
    if (channel === 'whatsapp') {
      const href = 'https://wa.me/?text=' + encodeURIComponent(full)
      if (pending) pending.location.href = href
      else window.open(href, '_blank', 'noopener')
    } else if (channel === 'email') {
      const href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(full)
      window.location.href = href
    } else if (channel === 'native') {
      try {
        await navigator.share({ title: subject, ...(text ? { text } : {}), url: t.url })
      } catch {
        /* Dismissed the sheet. Nothing to do. */
      }
    } else if (channel === 'copy') {
      try {
        await navigator.clipboard.writeText(full)
        setCopied(true)
        setTimeout(() => setCopied(false), 2200)
      } catch {
        window.prompt('Copy this', full)
      }
    }
  }

  const btn =
    tone === 'dark'
      ? 'tap-target flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur transition active:scale-95'
      : 'tap-target flex items-center justify-center gap-2 rounded-full border border-[#1a2430]/20 bg-white px-4 py-3 text-sm font-semibold text-[#1a2430] transition active:scale-95'

  return (
    <div className="flex flex-col gap-3" aria-busy={busy}>
      {preview ? (
        <div className="flex flex-col gap-3 rounded-2xl rounded-tl-sm bg-[#dcf8c6] p-4 shadow">
          {preview}
      <button
            type="button"
            onClick={() => go('whatsapp')}
            className="tap-target flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-5 py-4 text-base font-bold text-[#0b2e17] transition active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
            </svg>
            Send on WhatsApp
          </button>
        </div>
      ) : (
      <button
          type="button"
          onClick={() => go('whatsapp')}
          className="tap-target flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-5 py-4 text-base font-bold text-[#0b2e17] transition active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
          </svg>
          Send on WhatsApp
        </button>
      )}
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => go('email')} className={btn}>
          Email
        </button>
        {canNative ? (
          <button type="button" onClick={() => go('native')} className={btn}>
            Share…
          </button>
        ) : (
          <button type="button" onClick={() => go('copy')} className={btn}>
            {copied ? 'Copied ✓' : text ? 'Copy message' : 'Copy link'}
          </button>
        )}
      </div>
      {canNative ? (
        <button type="button" onClick={() => go('copy')} className={btn}>
          {copied ? 'Copied ✓' : text ? 'Copy message' : 'Copy link'}
        </button>
      ) : null}
      {imageBase && made ? <SaveImage base={imageBase} id={made.id} tone={tone} video={video} /> : null}
    </div>
  )
}

const SHAPES = [
  { key: 'square', label: 'Square' },
  { key: 'portrait', label: 'Post 4:5' },
  { key: 'story', label: 'Story' },
] as const

/**
 * Save the picture, for Instagram and anywhere a link is not enough. On a phone that can share
 * files the image goes to the share sheet, which is where "Save Image" lives; elsewhere it opens.
 */
function SaveImage({ base, id, tone, video }: { base: string; id: string; tone: 'dark' | 'light'; video?: string }) {
  const [busy, setBusy] = useState<string | null>(null)
  async function save(shape: string) {
    const href = shape === 'video' && video ? video : base + '/' + shape + '.jpg'
    count(id, 'share_initiated', 'image-' + shape)
    try {
      setBusy(shape)
      const blob = await fetch(href).then((r) => r.blob())
      const file = shape === 'video'
        ? new File([blob], 'dub-cracker.mp4', { type: blob.type || 'video/mp4' })
        : new File([blob], 'dub-cracker-' + shape + '.jpg', { type: blob.type || 'image/jpeg' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = file.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      }
    } catch {
      /* Dismissed, or no share sheet: fall back to opening the image. */
    } finally {
      setBusy(null)
    }
  }
  const muted = tone === 'dark' ? 'text-white/70' : 'text-[#1a2430]/70'
  const chip =
    tone === 'dark'
      ? 'tap-target rounded-full border border-white/25 px-3 py-2 text-xs font-semibold text-white'
      : 'tap-target rounded-full border border-[#1a2430]/20 px-3 py-2 text-xs font-semibold text-[#1a2430]'
  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <span className={'text-xs ' + muted}>{video ? 'Save it:' : 'Save the picture:'}</span>
      {video ? (
        <button type="button" onClick={() => save('video')} className={chip}>
          {busy === 'video' ? '…' : '▶ Video'}
        </button>
      ) : null}
      {SHAPES.map((s) => (
        <button key={s.key} type="button" onClick={() => save(s.key)} className={chip}>
          {busy === s.key ? '…' : s.label}
        </button>
      ))}
    </div>
  )
}
