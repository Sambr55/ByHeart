'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * TAPPING A NOTIFICATION TAKES YOU TO IT (2026-12-02).
 *
 * Sam's first ever morning line arrived and tapping it did nothing: the banner went and the
 * screen stayed where it was — first with WindowClient.navigate(), then with a posted
 * message. So the app does not depend on hearing from the worker at the right moment: the
 * worker also leaves a note in its cache (public/sw.js), and the app reads it whenever it is
 * shown or focused, as well as when a message arrives. Whichever lands first moves the app;
 * the note is deleted as it is used, so it moves once.
 *
 * Only a path on this site is followed, and only a note under a minute old: a stale one
 * must never pull somebody away from where they are hours later.
 */
const NOTE = '/__dub-open'
const FRESH_MS = 60_000

const safe = (url: unknown): url is string =>
  typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')

const report = (stage: string, path?: string) =>
  fetch('/api/push/click', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ stage, path }),
    keepalive: true,
  }).catch(() => undefined)

export function PushOpen() {
  const router = useRouter()
  useEffect(() => {
    let done = ''
    const go = (url: string, how: string) => {
      if (done === url) return
      done = url
      report('page-' + how, url)
      router.push(url)
      setTimeout(() => (done = ''), 5_000)
    }

    const readNote = async () => {
      if (typeof caches === 'undefined') return
      try {
        const cache = await caches.open('dub-push')
        const hit = await cache.match(NOTE)
        if (!hit) return
        await cache.delete(NOTE)
        const note = (await hit.json()) as { url?: unknown; at?: unknown }
        if (safe(note.url) && typeof note.at === 'number' && Date.now() - note.at < FRESH_MS) go(note.url, 'note')
      } catch {
        /* nothing to do */
      }
    }

    const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; url?: unknown } | null
      if (data?.type !== 'dub-open' || !safe(data.url)) return
      void caches?.open('dub-push').then((c) => c.delete(NOTE)).catch(() => undefined)
      go(data.url, 'message')
    }
    const onShow = () => {
      if (document.visibilityState === 'visible') void readNote()
    }

    sw?.addEventListener('message', onMessage)
    // addEventListener, unlike onmessage, does not start delivery on its own.
    sw?.startMessages()
    document.addEventListener('visibilitychange', onShow)
    window.addEventListener('focus', onShow)
    window.addEventListener('pageshow', onShow)
    void readNote()
    /* Tapped while the app is already on screen, nothing is "shown" or "focused" — so while
       visible it also looks every 1.5 s. A local cache read, not a request. */
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') void readNote()
    }, 1_500)
    return () => {
      window.clearInterval(poll)
      sw?.removeEventListener('message', onMessage)
      document.removeEventListener('visibilitychange', onShow)
      window.removeEventListener('focus', onShow)
      window.removeEventListener('pageshow', onShow)
    }
  }, [router])
  return null
}
