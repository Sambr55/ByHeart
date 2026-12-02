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
/** A tap note is used within a minute; an arrival note while you were away, within half an hour. */
const FRESH_MS = { click: 60_000, push: 30 * 60_000 }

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

    /*
      When the app last went off screen. An ARRIVAL note is only acted on if the line came
      while the app was away — one that lands while somebody is mid-lesson must never pull
      them out of it. A cold start has no such moment, so it takes any fresh note.
    */
    let hiddenAt = document.visibilityState === 'hidden' ? Date.now() : 0
    let cold = true

    type Note = { url?: unknown; at?: unknown; kind?: unknown }

    /** The worker's answer, which is current even when this page's view of the cache is not. */
    const askWorker = (): Promise<Note | null> =>
      new Promise((resolve) => {
        const ctl = navigator.serviceWorker?.controller
        if (!ctl) return resolve(null)
        const timer = window.setTimeout(() => {
          navigator.serviceWorker.removeEventListener('message', onReply)
          resolve(null)
        }, 1_500)
        function onReply(event: MessageEvent) {
          const data = event.data as { type?: string; note?: Note | null } | null
          if (data?.type !== 'dub-pending') return
          window.clearTimeout(timer)
          navigator.serviceWorker.removeEventListener('message', onReply)
          resolve(data.note ?? null)
        }
        navigator.serviceWorker.addEventListener('message', onReply)
        ctl.postMessage({ type: 'dub-pending?' })
      })

    const readNote = async (resuming: boolean) => {
      if (typeof caches === 'undefined') return
      try {
        const cache = await caches.open('dub-push')
        const hit = await cache.match(NOTE)
        let note: Note | null = hit ? ((await hit.json()) as Note) : null
        if (!note && resuming) note = await askWorker()
        if (resuming) report('page-resume ' + (note ? String(note.kind) : 'none') + (cold ? ' cold' : ''))
        if (!note) return
        const kind = note.kind === 'push' ? 'push' : 'click'
        if (typeof note.at !== 'number' || !safe(note.url)) return void cache.delete(NOTE)
        const age = Date.now() - note.at
        if (age > FRESH_MS[kind]) return void cache.delete(NOTE)
        if (kind === 'push') {
          // Only on coming back, and only for a line that arrived while away.
          if (!resuming) return
          /* 15 s of grace: a line that lands just before somebody leaves — the test button,
             then a swipe away — still counts as theirs to open (2026-12-02, Sam's test). */
          if (!cold && note.at < hiddenAt - 15_000) return void cache.delete(NOTE)
          if (!cold && !hiddenAt) return
        }
        await cache.delete(NOTE)
        navigator.serviceWorker?.controller?.postMessage({ type: 'dub-consumed' })
        go(note.url, 'note-' + kind)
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
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now()
        return
      }
      void readNote(true).then(() => {
        cold = false
        hiddenAt = 0
      })
    }

    sw?.addEventListener('message', onMessage)
    // addEventListener, unlike onmessage, does not start delivery on its own.
    sw?.startMessages()
    document.addEventListener('visibilitychange', onShow)
    window.addEventListener('focus', onShow)
    window.addEventListener('pageshow', onShow)
    void readNote(true).then(() => (cold = false))
    /* Tapped while the app is already on screen, nothing is "shown" or "focused" — so while
       visible it also looks every 1.5 s. A local cache read, not a request. */
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') void readNote(false)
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
