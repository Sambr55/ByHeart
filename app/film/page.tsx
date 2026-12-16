import Link from 'next/link'

export const metadata = {
  title: 'A Saturday in Lisbon — DUB',
  description:
    'A minute of DUB: the Portuguese for a real Saturday in Lisbon, learned on the phone and said for real.',
}

/**
 * THE FILM (2026-12-14): "A Saturday in Lisbon", a minute long (65 s since 16 Dec: the morning alert, the Google map and the translator were added), made from the app's own screens
 * and lines (~/Projects/dub-walkthrough-video). Linked from Today and the front door; it replaced the
 * guided walk (/walkthrough redirects here).
 *
 * A plain player on purpose: the phone's own controls, sound off until the viewer presses play
 * (browsers refuse autoplay with sound, and a muted autoplay would hide the music and the
 * stamps), playsInline so iOS does not take it full screen by itself.
 */
export default function FilmPage() {
  return (
    <main data-testid="film" className="flex min-h-svh flex-col items-center justify-center gap-4 bg-[#0e1116] px-4 py-6 text-white">
      <video
        data-testid="film-video"
        src="/film/dub-a-saturday-in-lisbon.mp4"
        poster="/film/poster.jpg"
        controls
        playsInline
        preload="metadata"
        className="max-h-[86svh] w-auto max-w-full rounded-2xl"
        style={{ aspectRatio: '9 / 16' }}
      />
      {/* "/" rather than /today: a visitor from the front door has no Today yet, and the front door sends members on to it. */}
      <Link href="/" className="tap-target eyebrow inline-flex items-center text-white/80">
        ← Back to DUB
      </Link>
    </main>
  )
}
