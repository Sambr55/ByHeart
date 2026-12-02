/**
 * DUB service worker.
 *
 * Its only job today is push. The notification carries the whole lesson — the
 * Portuguese in the title, the translation and the note in the body — because the
 * point of The Line is that reading it on a lock screen is already worth something.
 * Opening the app is optional and never nagged for.
 */

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { title: 'DUB', body: event.data ? event.data.text() : '' }
  }

  event.waitUntil(
    self.registration.showNotification(data.title || 'DUB', {
      body: data.body || '',
      icon: '/icon',
      badge: '/icon',
      // Replace yesterday's of the same kind rather than stacking a column of unread guilt;
      // a table reminder has its own tag so it never knocks the morning line off.
      tag: data.tag || 'dub-line',
      renotify: true,
      data: { url: data.url || '/line' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const path = (event.notification.data && event.notification.data.url) || '/line'
  const url = new URL(path, self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      /*
        An app already open is brought forward and told where to go (2026-12-02).

        This used to call navigate() on it, which an installed iPhone app does not reliably
        honour: Sam tapped his first morning line and nothing happened. Now the page moves
        itself with its own router (components/PushOpen.tsx), which works everywhere. With
        no window open, one is opened at the address.
      */
      const open = list.find((c) => 'focus' in c)
      if (open) {
        open.postMessage({ type: 'dub-open', url: path })
        return open.focus().catch(() => undefined)
      }
      return self.clients.openWindow(url)
    }),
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
