/**
 * DUB service worker.
 *
 * Its only job today is push. The notification carries the whole lesson — the
 * Portuguese in the title, the translation and the note in the body — because the
 * point of The Line is that reading it on a lock screen is already worth something.
 * Opening the app is optional and never nagged for.
 */

/** One word to the log about a tap (app/api/push/click). Never allowed to break the tap. */
const report = (stage, extra) =>
  fetch('/api/push/click', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(Object.assign({ stage }, extra || {})),
  }).catch(() => undefined)

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { title: 'DUB', body: event.data ? event.data.text() : '' }
  }

  /*
    THE NOTE IS LEFT WHEN THE LINE ARRIVES, NOT WHEN IT IS TAPPED (2026-12-02).

    On Sam's iPhone a tap never reached 'notificationclick' at all — open, locked, swiped
    away; the log had no tap from any of them — iOS simply brought DUB back as it was. This
    handler is the part iOS does run, so it leaves the note, and the app goes to the line's
    room when it next comes back to the screen (components/PushOpen.tsx).
  */
  const leaveNote = caches
    .open('dub-push')
    .then((cache) => cache.put('/__dub-open', new Response(JSON.stringify({ url: data.url || '/line', at: Date.now(), kind: 'push' }))))
    .catch(() => undefined)

  event.waitUntil(
    Promise.all([leaveNote, report('sw-push', { path: data.url || '/line' }), self.registration.showNotification(data.title || 'DUB', {
      body: data.body || '',
      icon: '/icon',
      badge: '/icon',
      // Replace yesterday's of the same kind rather than stacking a column of unread guilt;
      // a table reminder has its own tag so it never knocks the morning line off.
      tag: data.tag || 'dub-line',
      renotify: true,
      data: { url: data.url || '/line' },
    })]),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const path = (event.notification.data && event.notification.data.url) || '/line'
  const url = new URL(path, self.location.origin).href
  event.waitUntil(
    (async () => {
      /*
        THREE WAYS TO GET THERE, because an installed iPhone app has failed the first (2026-12-02).

        1. A note left in the worker's cache, which the app reads whenever it comes forward
           (components/PushOpen.tsx). It needs nothing from iOS except that the tap reached
           this handler, so it works even when the open window cannot be found or told.
        2. The open window is told directly and brought forward.
        3. With no window at all, one is opened at the address.
      */
      try {
        const cache = await caches.open('dub-push')
        await cache.put('/__dub-open', new Response(JSON.stringify({ url: path, at: Date.now(), kind: 'click' })))
      } catch {
        /* no cache: the other two still run */
      }
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      report('sw-click', { clients: list.length, path })
      const open = list.find((c) => 'focus' in c)
      if (open) {
        open.postMessage({ type: 'dub-open', url: path })
        await open.focus().catch(() => undefined)
        return
      }
      await self.clients.openWindow(url).catch(() => report('sw-open-failed', { path }))
    })(),
  )
})

/*
 * THE APP ASKS, ON COMING BACK, AND THE WORKER ANSWERS FROM ITS OWN CACHE (2026-12-02).
 *
 * An iPhone app resumed from the lock screen did not see the note this worker had just
 * written — a fresh launch did — so the page's own view of the cache goes stale while it
 * is suspended. The worker's view is always current, so the page asks it.
 */
self.addEventListener('message', (event) => {
  const data = event.data || {}
  if (data.type === 'dub-consumed') {
    event.waitUntil(caches.open('dub-push').then((cache) => cache.delete('/__dub-open')).catch(() => undefined))
    return
  }
  if (data.type !== 'dub-pending?' || !event.source) return
  event.waitUntil(
    caches
      .open('dub-push')
      .then((cache) => cache.match('/__dub-open'))
      .then((hit) => (hit ? hit.json() : null))
      .catch(() => null)
      .then((note) => event.source.postMessage({ type: 'dub-pending', note })),
  )
})

/*
 * NAVIGATIONS GO TO THE NETWORK, ALWAYS.
 *
 * Reported as "opening it from the home screen shows an old version", and that is iOS doing
 * what iOS does: a standalone web app holds its shell and does not revalidate the document
 * on launch, so somebody can be looking at a build from days ago while the deploy that
 * fixed their bug is sitting on the server. It is a bad enough failure on its own; it is
 * worse when it makes every fix look like it did not work.
 *
 * `cache: 'reload'` is the point — it bypasses the HTTP cache rather than merely asking it
 * nicely. Only navigations, so scripts, images and audio still come from the cache where
 * they belong and the app is not slower for it.
 *
 * Offline still works exactly as well as it did, which is to say not at all: if the network
 * refuses, this hands the request back to the browser to fail in its usual way rather than
 * inventing an error page nobody has designed.
 */
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.mode !== 'navigate') return
  event.respondWith(
    fetch(req, { cache: 'reload' }).catch(() => fetch(req)),
  )
})

/*
 * And the new worker takes over immediately rather than waiting for every tab to close.
 *
 * Without these, a fix to the worker itself would sit behind the very staleness it exists
 * to remove.
 */
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
