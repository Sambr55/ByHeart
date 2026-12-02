'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * TAPPING A NOTIFICATION TAKES YOU TO IT (2026-12-02).
 *
 * Sam's first ever morning line arrived and tapping it did nothing: the banner went and
 * the screen stayed where it was. The service worker used to move an open app with
 * WindowClient.navigate(), which an installed iPhone app does not reliably honour — and
 * when it fails there is nothing to see. Now the worker brings the app forward and posts
 * the address here, and the app moves itself with its own router, which always works.
 *
 * Only a path on this site is followed: a message is data, and nothing outside DUB is
 * somewhere a notification should be able to send you.
 */
export function PushOpen() {
  const router = useRouter()
  useEffect(() => {
    const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined
    if (!sw) return
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; url?: string } | null
      if (data?.type !== 'dub-open' || typeof data.url !== 'string') return
      if (!data.url.startsWith('/') || data.url.startsWith('//')) return
      router.push(data.url)
    }
    sw.addEventListener('message', onMessage)
    // addEventListener, unlike onmessage, does not start delivery on its own.
    sw.startMessages()
    return () => sw.removeEventListener('message', onMessage)
  }, [router])
  return null
}
