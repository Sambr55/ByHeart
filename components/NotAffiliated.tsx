/**
 * THE NOT-AFFILIATED LINE (2026-12-14), wherever DUB names a film, a song or a person.
 *
 * Using a name to say what a line refers to is ordinary; implying the film or the singer
 * is behind DUB is not, and it is the thing a rights holder (or App Review, under 5.2.1)
 * objects to first. One sentence, the same everywhere, so it is said once and said right.
 */
export const NOT_AFFILIATED =
  'DUB is an independent language course. The films, music and people it refers to are not connected with DUB, and their makers have not endorsed it.'

export function NotAffiliated({ className = '' }: { className?: string }) {
  return (
    <p data-testid="not-affiliated" className={'text-[0.7rem] leading-relaxed text-muted ' + className}>
      {NOT_AFFILIATED}
    </p>
  )
}
