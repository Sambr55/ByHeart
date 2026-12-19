'use client'

import { useRef, useState } from 'react'

/**
 * A card that moves (2026-12-19). It plays silently on its own (a browser won't play sound
 * until somebody taps), with "Tap for sound" on top; tapping plays it again from the start
 * with sound and controls. Used in the maker's preview and in the opened cracker.
 */
export function CardVideo({ src, poster, label, className = '' }: { src: string; poster?: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [sound, setSound] = useState(false)
  return (
    <div className={'relative mx-auto w-full ' + className}>
      <video ref={ref} src={src} poster={poster} autoPlay muted loop={!sound} playsInline controls={sound} aria-label={label} className="w-full rounded-2xl shadow-2xl shadow-black/40" />
      {sound ? null : (
        <button
          type="button"
          onClick={() => {
            const v = ref.current
            if (!v) return
            setSound(true)
            v.muted = false
            v.loop = false
            v.currentTime = 0
            void v.play().catch(() => {})
          }}
          className="absolute inset-x-0 bottom-4 mx-auto w-max rounded-full bg-black/70 px-4 py-2 text-sm font-bold text-white backdrop-blur"
        >
          🔊 Tap for sound
        </button>
      )}
    </div>
  )
}
