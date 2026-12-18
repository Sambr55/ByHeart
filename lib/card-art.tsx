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


/* ── Pieces shared by the new cards (plain functions: Satori draws them inside an <svg>). ── */

function mistletoe(x: number, y: number, k = 1) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M12 0 C 10 22, 6 34, -6 48" fill="none" stroke="#c9a24a" strokeWidth="3" />
      <path d="M16 0 C 20 16, 28 26, 40 34" fill="none" stroke="#c9a24a" strokeWidth="2.5" />
      <path d="M0 0 h28 l-7 12 l-7 -7 l-7 7 z" fill="#c8102e" />
      <ellipse cx="-14" cy="46" rx="18" ry="7" transform="rotate(-30 -14 46)" fill="#3f6b36" />
      <ellipse cx="4" cy="56" rx="18" ry="7" transform="rotate(80 4 56)" fill="#4f7d40" />
      <ellipse cx="48" cy="34" rx="16" ry="6" transform="rotate(30 48 34)" fill="#3f6b36" />
      <circle cx="-4" cy="52" r="5" fill="#fbf1e6" />
      <circle cx="-10" cy="58" r="4" fill="#fbf1e6" />
      <circle cx="40" cy="38" r="4" fill="#fbf1e6" />
    </g>
  )
}

/** A brogue, side on, toe to the left, about 112 × 48. */
function brogue(x: number, y: number, rot: number, upper: string) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} 56 24)`}>
      <path d="M0 36 C 0 22, 14 15, 34 13 L 58 9 C 68 3, 84 0, 98 2 C 108 4, 112 12, 112 22 L 112 38 Q 112 42 106 42 L 6 42 Q 0 42 0 36 Z" fill={upper} />
      <rect x="0" y="40" width="112" height="7" rx="3" fill="#1b1310" />
      <rect x="88" y="38" width="22" height="12" rx="2" fill="#1b1310" />
      <path d="M44 12 l 6 10 M52 10 l 6 10 M60 8 l 6 10" stroke="#f3e2c7" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 30 q 30 -6 54 -2" fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="2 4" />
    </g>
  )
}

/** A stiletto, side on, toe to the left, about 108 × 60. */
function heel(x: number, y: number, rot: number, upper: string) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} 54 30)`}>
      <path d="M0 48 C 2 40, 16 36, 30 36 L 56 34 C 70 32, 84 20, 94 8 L 102 4 C 107 6, 108 12, 105 17 L 99 27 L 96 60 L 92 60 L 89 31 C 79 43, 65 51, 49 53 L 6 55 Q 0 55 0 48 Z" fill={upper} />
      <path d="M30 37 C 50 36, 70 30, 88 14" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="2" />
    </g>
  )
}

function santaHat(x: number, y: number, rot: number, k = 1) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <path d="M0 40 C 10 10, 40 -6, 74 4 C 60 14, 54 28, 56 40 Z" fill="#c8102e" />
      <rect x="-6" y="34" width="68" height="16" rx="8" fill="#fbf6ea" />
      <circle cx="78" cy="6" r="10" fill="#fbf6ea" />
    </g>
  )
}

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
    case 'kiss': {
      /* A kiss, pressed on: upper and lower lip nearly touching, lipstick creases, a little gloss. */
      const UP = 'M8 74 C 30 42, 70 20, 96 38 C 104 43, 108 48, 110 51 C 112 48, 116 43, 124 38 C 150 20, 190 42, 212 74 C 182 69, 150 64, 110 69 C 70 64, 38 69, 8 74 Z'
      const LO = 'M8 77 C 40 74, 74 70, 110 75 C 146 70, 180 74, 212 77 C 198 122, 158 148, 110 148 C 62 148, 22 122, 8 77 Z'
      const creases = (
        <g>
          {[28, 44, 60, 76, 92, 128, 144, 160, 176, 192].map((x) => (
            <path key={'u' + x} d={`M${x} ${x < 110 ? 66 - (110 - x) * 0.12 : 66 - (x - 110) * 0.12} q 2 -10 -1 -18`} fill="none" stroke="#7d0a1c" strokeWidth="2" opacity="0.45" />
          ))}
          {[32, 50, 68, 88, 110, 132, 152, 170, 188].map((x) => (
            <path key={'l' + x} d={`M${x} 84 q 3 ${26 - Math.abs(110 - x) * 0.14} -1 ${48 - Math.abs(110 - x) * 0.34}`} fill="none" stroke="#7d0a1c" strokeWidth="2" opacity="0.4" />
          ))}
        </g>
      )
      return (
        <svg width={w} height={Math.round(w * 0.66)} viewBox="0 0 400 264">
          <defs>
            {/* Creases stay inside the lips. */}
            <clipPath id="lips">
              <path d={UP} />
              <path d={LO} />
            </clipPath>
          </defs>
          {/* Mistletoe, hanging in from the top: the oldest excuse there is. */}
          <path d="M300 0 C 298 26, 292 42, 280 58" fill="none" stroke="#c9a24a" strokeWidth="3.5" />
          <path d="M304 0 C 308 18, 316 30, 330 40" fill="none" stroke="#c9a24a" strokeWidth="3" />
          <path d="M288 0 h30 l-8 14 l-7 -8 l-7 8 z" fill="#d0102c" />
          <ellipse cx="268" cy="56" rx="22" ry="9" transform="rotate(-30 268 56)" fill="#3f6b36" />
          <ellipse cx="292" cy="70" rx="22" ry="9" transform="rotate(80 292 70)" fill="#4f7d40" />
          <ellipse cx="340" cy="40" rx="20" ry="8" transform="rotate(30 340 40)" fill="#3f6b36" />
          <ellipse cx="322" cy="54" rx="20" ry="8" transform="rotate(-70 322 54)" fill="#4f7d40" />
          <circle cx="280" cy="64" r="6" fill="#fbf1e6" />
          <circle cx="272" cy="70" r="5" fill="#fbf1e6" />
          <circle cx="328" cy="46" r="5" fill="#fbf1e6" />
          <g transform="translate(40 54) rotate(-8 130 90) scale(1.22)">
            <path d={UP} fill="#d0102c" />
            <path d={LO} fill="#d0102c" />
            <g clipPath="url(#lips)">{creases}</g>
            <path d="M54 104 q 26 14 58 8" fill="none" stroke="#ff6b7d" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
            <path d="M52 44 q 18 -12 34 -2" fill="none" stroke="#ff6b7d" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
          </g>
          {/* …and another, fainter, lower down, as if the first wasn't enough. */}
          <g transform="translate(300 178) rotate(16) scale(0.38)" opacity="0.75">
            <path d={UP} fill="#d0102c" />
            <path d={LO} fill="#d0102c" />
          </g>
        </svg>
      )
    }
    case 'shoes': {
      /* The foot of the bed, the duvet sliding off it, two pairs kicked off. Nothing else said. */
      const pair = look.pair ?? 'brogue-heel'
      const A = pair === 'heel-heel' ? 'heel' : 'brogue'
      const B = pair === 'brogue-brogue' ? 'brogue' : 'heel'
      const colA = A === 'heel' ? '#e8b25a' : '#b8763f'
      const colB = B === 'heel' ? '#d0102c' : '#7d2a26'
      const shoe = (kind: string, x: number, y: number, rot: number, colour: string) => (
        <g transform={`translate(${x} ${y}) scale(1.3)`}>{kind === 'heel' ? heel(0, 0, rot, colour) : brogue(0, 0, rot, colour)}</g>
      )
      return (
        <svg width={w} height={Math.round(w * 0.7)} viewBox="0 0 400 280">
          {/* the end of the bed: a thick duvet, one corner sliding off to the floor */}
          <path d="M26 6 H372 C 392 6, 400 18, 400 36 V 168 C 398 188, 382 196, 366 186 C 352 150, 332 126, 300 114 C 238 94, 150 112, 62 104 C 30 102, 6 92, 2 72 C -2 44, 4 6, 26 6 Z" fill="#c9b5a3" />
          <path d="M26 0 H372 C 392 0, 400 12, 400 30 V 156 C 398 176, 382 184, 366 174 C 352 138, 332 114, 300 102 C 238 82, 150 100, 62 92 C 30 90, 6 80, 2 60 C -2 34, 4 0, 26 0 Z" fill="#f1e4d6" />
          <path d="M40 34 C 110 52, 180 40, 250 58 M300 30 C 330 44, 360 60, 380 96 M330 120 C 350 136, 362 150, 370 166" fill="none" stroke="#dcc9b6" strokeWidth="5" strokeLinecap="round" />
          {mistletoe(60, 0, 0.75)}
          {shoe(A, 6, 168, -10, colA)}
          {shoe(A, 112, 200, 16, colA)}
          {shoe(B, 206, 184, 8, colB)}
          {shoe(B, 262, 140, -30, colB)}
          {santaHat(164, 250, -14, 0.62)}
        </svg>
      )
    }
    case 'dnd':
      return (
        <svg width={w} height={Math.round(w * 0.66)} viewBox="0 0 400 264">
          {/* a hotel door, its lever handle, and the only sign that matters */}
          <rect x="70" y="0" width="260" height="264" fill="#5a0f18" />
          <rect x="92" y="18" width="216" height="110" rx="6" fill="none" stroke="#3f0a11" strokeWidth="6" />
          <rect x="92" y="148" width="216" height="130" rx="6" fill="none" stroke="#3f0a11" strokeWidth="6" />
          <rect x="250" y="112" width="16" height="44" rx="6" fill="#d9b25a" />
          <rect x="196" y="118" width="70" height="14" rx="7" fill="#e8c46a" />
          {/* the hanger, swinging a little */}
          <g transform="rotate(8 226 126)">
            <path d="M196 126 h60 v118 a10 10 0 0 1 -10 10 h-40 a10 10 0 0 1 -10 -10 z" fill="#fbecd9" />
            <circle cx="226" cy="146" r="16" fill="#5a0f18" />
            <path d="M214 196 a22 22 0 1 0 26 -26 a17 17 0 1 1 -26 26 z" fill="#c8102e" />
            <circle cx="244" cy="214" r="3" fill="#c8102e" />
            <circle cx="208" cy="226" r="2.5" fill="#c8102e" />
          </g>
          {santaHat(186, 84, 8, 0.9)}
        </svg>
      )
    case 'airmail':
      return (
        <svg width={w} height={Math.round(w * 0.66)} viewBox="0 0 400 264">
          <defs>
            <pattern id="air" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="28" height="28" fill="#fbf4e6" />
              <rect width="7" height="28" fill="#c8372d" />
              <rect x="14" width="7" height="28" fill="#2b5ea8" />
            </pattern>
          </defs>
          {/* a dotted flight path, from far away to here */}
          <path d="M10 60 C 80 0, 150 10, 200 40" fill="none" stroke="#fbf4e6" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" opacity="0.8" />
          <path d="M200 40 l 18 -2 l -12 -8 l 4 -6 l -6 1 l -6 9 l -10 -1 l 3 5 z" fill="#fbf4e6" />
          <g transform="rotate(-5 200 160)">
            <rect x="60" y="70" width="280" height="176" rx="6" fill="url(#air)" />
            <rect x="72" y="82" width="256" height="152" rx="3" fill="#fbf4e6" />
            <path d="M72 82 L 200 168 L 328 82" fill="none" stroke="#d9c9ac" strokeWidth="3" />
            {/* the seal: a heart pressed in red wax */}
            <circle cx="200" cy="168" r="24" fill="#a8152a" />
            <path d="M200 182 C 190 175 184 169 184 162 A 7 7 0 0 1 200 158 A 7 7 0 0 1 216 162 C 216 169 210 175 200 182 Z" fill="#d42a42" />
            {/* the stamp */}
            <rect x="272" y="94" width="42" height="50" fill="#f0c46a" stroke="#fbf4e6" strokeWidth="4" strokeDasharray="4 3" />
            <circle cx="293" cy="119" r="11" fill="#2b5ea8" />
            <circle cx="293" cy="119" r="4" fill="#f0c46a" />
          </g>
        </svg>
      )
    case 'table':
      return (
        <svg width={w} height={Math.round(w * 0.66)} viewBox="0 0 400 264">
          <defs>
            <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* the empty chair, pulled in */}
          <rect x="66" y="58" width="12" height="130" rx="4" fill="#3a2a1c" />
          <rect x="150" y="58" width="12" height="130" rx="4" fill="#3a2a1c" />
          <rect x="66" y="58" width="96" height="12" rx="4" fill="#3a2a1c" />
          <rect x="66" y="92" width="96" height="9" rx="4" fill="#3a2a1c" />
          <circle cx="282" cy="96" r="92" fill="url(#glow)" />
          {/* the cloth, and the place still laid */}
          <path d="M0 170 H400 V264 H0 Z" fill="#f1e8d8" />
          <path d="M0 170 H400 V178 H0 Z" fill="#ddd0b8" />
          <ellipse cx="128" cy="204" rx="64" ry="18" fill="#ffffff" stroke="#d8cab0" strokeWidth="3" />
          <ellipse cx="128" cy="204" rx="40" ry="10" fill="#f6efe2" />
          <rect x="44" y="190" width="6" height="34" rx="3" fill="#b9ad98" transform="rotate(-8 47 207)" />
          <rect x="206" y="190" width="6" height="34" rx="3" fill="#b9ad98" transform="rotate(8 209 207)" />
          {/* a glass, poured */}
          <path d="M238 140 h28 c 0 22, -8 30, -14 30 c -6 0, -14 -8, -14 -30 z" fill="#f6efe2" fillOpacity="0.5" stroke="#d8cab0" strokeWidth="2" />
          <path d="M241 150 h22 c -2 12, -6 16, -11 16 c -5 0, -9 -4, -11 -16 z" fill="#7a1420" />
          <rect x="250" y="170" width="4" height="22" fill="#d8cab0" />
          <ellipse cx="252" cy="194" rx="12" ry="3" fill="#d8cab0" />
          {/* the candle */}
          <rect x="268" y="116" width="28" height="74" rx="4" fill="#fbf6ea" />
          <ellipse cx="282" cy="192" rx="26" ry="7" fill="#c9a24a" />
          <path d="M282 72 C 270 92, 274 108, 282 112 C 290 108, 294 92, 282 72 Z" fill="#ffd27a" />
          <path d="M282 90 C 278 100, 279 106, 282 108 C 285 106, 286 100, 282 90 Z" fill="#fff4d6" />
          <rect x="281" y="110" width="2" height="7" fill="#3a2a1c" />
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
