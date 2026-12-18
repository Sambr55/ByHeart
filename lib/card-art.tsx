/**
 * THE CARDS' ILLUSTRATIONS (2026-12-18), for lib/cracker-image.tsx.
 *
 * Satori hands an <svg> to resvg as a picture, so these can be ordinary SVG — paths, arcs,
 * patterns — but they must be called as plain functions that return the <svg> (Satori does
 * not expand components inside one). Shapes and literal colours only: no text, because the
 * picture is drawn without the page's fonts. Each is drawn on its own viewBox and scaled by
 * the width it is given.
 */
import { CrackerLeft, CrackerRight } from '@/components/campaign/crackerShape'
import type { CardLook } from '@/content/campaigns/types'

const HEART = 'M50 88 C 20 66 0 46 0 26 A 25 25 0 0 1 50 16 A 25 25 0 0 1 100 26 C 100 46 80 66 50 88 Z'

export function art(look: CardLook, w: number, theme: { wrap: string; gold: string; paper: string }) {
  switch (look.art) {
    case 'cracker':
      return (
        <svg width={w} height={Math.round((w * 140) / 400)} viewBox="0 0 400 140">
          <g transform="rotate(-8 200 70)">
            {CrackerLeft(theme)}
            {CrackerRight(theme)}
          </g>
        </svg>
      )
    case 'hearts':
      return (
        <svg width={w} height={Math.round(w * 0.5)} viewBox="0 0 400 200">
          <g transform="translate(150 40) rotate(-10 50 45) scale(1.1)">
            <path d={HEART} fill={look.accent} />
          </g>
          <g transform="translate(60 100) rotate(-22 50 45) scale(0.55)">
            <path d={HEART} fill="#d94b5c" />
          </g>
          <g transform="translate(285 85) rotate(18 50 45) scale(0.7)">
            <path d={HEART} fill="#d94b5c" />
          </g>
          <g transform="translate(250 20) rotate(12 50 45) scale(0.35)">
            <path d={HEART} fill={look.accent} opacity="0.8" />
          </g>
          <g transform="translate(110 15) rotate(-15 50 45) scale(0.28)">
            <path d={HEART} fill="#ffe9d6" opacity="0.8" />
          </g>
        </svg>
      )
    case 'bubbles':
      return (
        <svg width={w} height={Math.round(w * 0.55)} viewBox="0 0 400 220">
          {/* Three people talking at once: the group chat, drawn. */}
          <path d="M20 30 h170 a22 22 0 0 1 22 22 v50 a22 22 0 0 1 -22 22 h-120 l-34 30 l6 -30 h-22 a22 22 0 0 1 -22 -22 v-50 a22 22 0 0 1 22 -22 z" fill="#fff4df" />
          <circle cx="70" cy="77" r="10" fill="#c8372d" />
          <circle cx="110" cy="77" r="10" fill="#c8372d" />
          <circle cx="150" cy="77" r="10" fill="#c8372d" />
          <path d="M230 70 h140 a20 20 0 0 1 20 20 v44 a20 20 0 0 1 -20 20 h-14 l6 28 l-32 -28 h-100 a20 20 0 0 1 -20 -20 v-44 a20 20 0 0 1 20 -20 z" fill="#ffd34d" />
          <rect x="250" y="96" width="110" height="12" rx="6" fill="#c8372d" />
          <rect x="250" y="118" width="74" height="12" rx="6" fill="#c8372d" />
          <path d="M120 150 h90 a18 18 0 0 1 18 18 v24 a18 18 0 0 1 -18 18 h-90 a18 18 0 0 1 -18 -18 v-24 a18 18 0 0 1 18 -18 z" fill="#1a2430" />
          <rect x="130" y="166" width="22" height="22" rx="11" fill="#ffd34d" />
          <rect x="160" y="166" width="22" height="22" rx="11" fill="#ffd34d" />
          <rect x="190" y="166" width="22" height="22" rx="11" fill="#ffd34d" />
        </svg>
      )
    case 'menu':
      return (
        <svg width={w} height={Math.round(w * 0.62)} viewBox="0 0 400 248">
          {/* A café menu, and a finger doing all the talking. */}
          <g transform="rotate(-4 170 120)">
            <rect x="70" y="14" width="200" height="226" rx="10" fill="#ffffff" stroke="#1a2430" strokeWidth="5" />
            <rect x="110" y="36" width="120" height="16" rx="8" fill="#c8372d" />
            {[78, 112, 146, 180].map((y) => (
              <g key={y}>
                <rect x="94" y={y} width="104" height="10" rx="5" fill="#1a2430" opacity="0.75" />
                <rect x="212" y={y} width="34" height="10" rx="5" fill="#1f5d8c" />
              </g>
            ))}
            <rect x="94" y="208" width="60" height="10" rx="5" fill="#1a2430" opacity="0.35" />
          </g>
          {/* the hand: cuff, fist, and one very sure finger */}
          <g transform="translate(232 112) rotate(-18)">
            <rect x="96" y="22" width="70" height="60" rx="8" fill="#1f5d8c" />
            <rect x="40" y="16" width="72" height="72" rx="30" fill="#f2c9a1" stroke="#1a2430" strokeWidth="5" />
            <rect x="-58" y="22" width="120" height="30" rx="15" fill="#f2c9a1" stroke="#1a2430" strokeWidth="5" />
            <path d="M62 60 q -16 6 -10 22" fill="none" stroke="#1a2430" strokeWidth="5" strokeLinecap="round" />
            <path d="M-80 -6 l -16 -12 M-84 36 l -22 0 M-80 76 l -16 12" stroke="#c8372d" strokeWidth="6" strokeLinecap="round" />
          </g>
        </svg>
      )
    case 'tram':
      return (
        <svg width={w} height={Math.round(w * 0.6)} viewBox="0 0 400 240">
          {/* The 28, rounding the corner. */}
          <line x1="200" y1="6" x2="232" y2="52" stroke="#1a2430" strokeWidth="5" />
          <line x1="150" y1="2" x2="300" y2="2" stroke="#1a2430" strokeWidth="4" />
          <rect x="60" y="50" width="280" height="150" rx="26" fill="#f7d64a" stroke="#1a2430" strokeWidth="6" />
          <rect x="60" y="50" width="280" height="56" rx="26" fill="#fbf4e6" stroke="#1a2430" strokeWidth="6" />
          {[82, 136, 190, 244].map((x) => (
            <rect key={x} x={x} y="64" width="44" height="32" rx="6" fill="#7fb3da" stroke="#1a2430" strokeWidth="4" />
          ))}
          <rect x="298" y="64" width="28" height="100" rx="6" fill="#7fb3da" stroke="#1a2430" strokeWidth="4" />
          <rect x="92" y="126" width="60" height="34" rx="6" fill="#1a2430" />
          <rect x="104" y="134" width="14" height="18" rx="2" fill="#f7d64a" />
          <rect x="124" y="134" width="14" height="18" rx="2" fill="#f7d64a" />
          <rect x="60" y="176" width="280" height="10" fill="#b8231c" />
          <circle cx="118" cy="206" r="20" fill="#1a2430" />
          <circle cx="282" cy="206" r="20" fill="#1a2430" />
          <circle cx="118" cy="206" r="7" fill="#f7d64a" />
          <circle cx="282" cy="206" r="7" fill="#f7d64a" />
          <rect x="0" y="226" width="400" height="8" rx="4" fill="#1a2430" />
          {/* tinsel on the roof */}
          <path d="M70 52 q 22 18 44 0 q 22 18 44 0 q 22 18 44 0 q 22 18 44 0 q 22 18 44 0 q 22 18 44 0" fill="none" stroke="#b8231c" strokeWidth="5" />
        </svg>
      )
    case 'fish':
      return (
        <svg width={w} height={Math.round(w * 0.55)} viewBox="0 0 400 220">
          {/* A bacalhau in a Santa hat. It knows what's coming. */}
          <path d="M60 120 C 110 50, 250 50, 300 112 C 250 176, 110 180, 60 120 Z" fill="#d7dde6" stroke="#f6ecd9" strokeWidth="6" />
          <path d="M300 112 L 370 64 L 352 116 L 372 168 Z" fill="#d7dde6" stroke="#f6ecd9" strokeWidth="6" strokeLinejoin="round" />
          <path d="M150 74 q 20 -26 48 -4" fill="#b9c3d1" />
          <path d="M140 150 q 24 26 54 6" fill="#b9c3d1" />
          <circle cx="104" cy="108" r="14" fill="#ffffff" />
          <circle cx="100" cy="108" r="7" fill="#14284a" />
          <path d="M66 132 q 14 8 24 0" fill="none" stroke="#14284a" strokeWidth="5" strokeLinecap="round" />
          {[170, 200, 230].map((x) => (
            <path key={x} d={`M${x} 96 q 10 16 0 32`} fill="none" stroke="#b9c3d1" strokeWidth="4" />
          ))}
          {/* the hat */}
          <path d="M70 84 L 132 54 L 92 10 Z" fill="#c8372d" />
          <rect x="62" y="76" width="78" height="18" rx="9" transform="rotate(-24 100 85)" fill="#ffffff" />
          <circle cx="90" cy="10" r="12" fill="#ffffff" />
          {/* sparkle */}
          <path d="M330 30 l 6 14 l 14 6 l -14 6 l -6 14 l -6 -14 l -14 -6 l 14 -6 z" fill={look.accent} />
          <path d="M30 40 l 4 9 l 9 4 l -9 4 l -4 9 l -4 -9 l -9 -4 l 9 -4 z" fill={look.accent} />
        </svg>
      )
    default:
      return null
  }
}

/** Blue-and-white tiles, edge to edge, for the azulejo card. */
export function tiles(width: number, height: number, ink: string) {
  const s = 120
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <pattern id="az" width={s} height={s} patternUnits="userSpaceOnUse">
          <rect width={s} height={s} fill="#f7f4ec" />
          <rect x="1" y="1" width={s - 2} height={s - 2} fill="none" stroke={ink} strokeOpacity="0.25" strokeWidth="2" />
          <circle cx={s / 2} cy={s / 2} r="14" fill={ink} />
          <ellipse cx={s / 2} cy={s / 2 - 30} rx="10" ry="18" fill={ink} />
          <ellipse cx={s / 2} cy={s / 2 + 30} rx="10" ry="18" fill={ink} />
          <ellipse cx={s / 2 - 30} cy={s / 2} rx="18" ry="10" fill={ink} />
          <ellipse cx={s / 2 + 30} cy={s / 2} rx="18" ry="10" fill={ink} />
          <circle cx="0" cy="0" r="22" fill={ink} opacity="0.8" />
          <circle cx={s} cy="0" r="22" fill={ink} opacity="0.8" />
          <circle cx="0" cy={s} r="22" fill={ink} opacity="0.8" />
          <circle cx={s} cy={s} r="22" fill={ink} opacity="0.8" />
          <circle cx={s / 2} cy={s / 2} r="5" fill="#f7f4ec" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill="url(#az)" />
    </svg>
  )
}

/** Ruled lines for the letter. */
export function ruled(width: number, height: number, gap: number) {
  const lines = []
  for (let y = gap * 2; y < height; y += gap) lines.push(y)
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <rect width={width} height={height} fill="#fbf6ea" />
      {lines.map((y) => (
        <line key={y} x1="0" y1={y} x2={width} y2={y} stroke="#9fb7d6" strokeWidth="2" />
      ))}
      <line x1={gap * 1.6} y1="0" x2={gap * 1.6} y2={height} stroke="#e39a9a" strokeWidth="2.5" />
    </svg>
  )
}

/** The torn top and bottom of a till receipt. */
export function receiptEdge(width: number, h: number, flip = false) {
  const teeth = Math.round(width / 28)
  const step = width / teeth
  let d = `M0 ${flip ? 0 : h}`
  for (let i = 0; i < teeth; i++) d += ` L ${i * step + step / 2} ${flip ? h : 0} L ${(i + 1) * step} ${flip ? 0 : h}`
  d += flip ? ` L ${width} 0 Z` : ` L ${width} ${h} Z`
  return (
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`}>
      <path d={d} fill="#fbfaf6" />
    </svg>
  )
}
