/**
 * The cracker, as plain SVG elements (2026-12-18).
 *
 * Shared by the page, which animates the two halves apart, and by the social images, which
 * are drawn by Satori. So nothing here may use a hook, a class or CSS: only shapes and
 * literal colours. Drawn on a 400 × 140 box, torn down the middle at x = 200.
 *
 * Satori does not expand components or fragments inside an <svg>, so the images call these
 * as plain functions — CrackerLeft(colours) — and each returns a single <g>.
 */

export interface CrackerColours {
  wrap: string
  gold: string
  paper: string
}

/* The tear: a zigzag down the middle, shared by both halves so they fit back together. */
const TEAR = [
  [200, 30], [206, 42], [196, 54], [206, 66], [196, 78], [206, 90], [196, 102], [200, 110],
]
const tearDown = TEAR.map(([x, y]) => `L ${x} ${y}`).join(' ')
const tearUp = [...TEAR].reverse().map(([x, y]) => `L ${x} ${y}`).join(' ')

export function CrackerLeft({ wrap, gold, paper }: CrackerColours) {
  return (
    <g>
      {/* end tube */}
      <rect x="8" y="38" width="74" height="64" rx="12" fill={wrap} />
      <rect x="8" y="38" width="10" height="64" rx="5" fill={gold} />
      <path d="M 30 38 L 30 102 M 48 38 L 48 102 M 66 38 L 66 102" stroke={paper} strokeOpacity="0.35" strokeWidth="2" />
      {/* the pinch, and its ribbon */}
      <path d="M 82 40 L 112 60 L 112 80 L 82 100 Z" fill={wrap} />
      <rect x="104" y="56" width="10" height="28" rx="3" fill={gold} />
      {/* the body, to the tear */}
      <path d={`M 126 30 L 200 30 ${tearDown} L 126 110 Q 112 110 112 96 L 112 44 Q 112 30 126 30 Z`} fill={wrap} />
      <path d="M 112 46 L 202 46 M 112 94 L 202 94" stroke={gold} strokeWidth="3" />
      <circle cx="152" cy="70" r="7" fill={gold} />
      <circle cx="176" cy="58" r="3.5" fill={paper} />
      <circle cx="176" cy="82" r="3.5" fill={paper} />
      <circle cx="128" cy="58" r="3.5" fill={paper} />
      <circle cx="128" cy="82" r="3.5" fill={paper} />
    </g>
  )
}

export function CrackerRight({ wrap, gold, paper }: CrackerColours) {
  return (
    <g>
      <path d={`M 200 30 L 274 30 Q 288 30 288 44 L 288 96 Q 288 110 274 110 L 200 110 ${tearUp.replace(/^L 200 110 /, '')} Z`} fill={wrap} />
      <path d="M 198 46 L 288 46 M 198 94 L 288 94" stroke={gold} strokeWidth="3" />
      <circle cx="248" cy="70" r="7" fill={gold} />
      <circle cx="224" cy="58" r="3.5" fill={paper} />
      <circle cx="224" cy="82" r="3.5" fill={paper} />
      <circle cx="272" cy="58" r="3.5" fill={paper} />
      <circle cx="272" cy="82" r="3.5" fill={paper} />
      <path d="M 318 40 L 288 60 L 288 80 L 318 100 Z" fill={wrap} />
      <rect x="286" y="56" width="10" height="28" rx="3" fill={gold} />
      <rect x="318" y="38" width="74" height="64" rx="12" fill={wrap} />
      <rect x="382" y="38" width="10" height="64" rx="5" fill={gold} />
      <path d="M 334 38 L 334 102 M 352 38 L 352 102 M 370 38 L 370 102" stroke={paper} strokeOpacity="0.35" strokeWidth="2" />
    </g>
  )
}
