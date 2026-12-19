import 'server-only'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { art, receiptEdge, ruled, tiles } from '@/lib/card-art'
import { greetingByKey, templateById } from '@/content/campaigns/christmas-cracker'
import type { Card } from '@/lib/campaigns'
import type { Campaign } from '@/content/campaigns/types'

/**
 * THE CRACKER AS A PICTURE (2026-12-18): the social card in every shape the brief asks for.
 *
 *   square    1080 × 1080   a post
 *   portrait  1080 × 1350   a 4:5 post
 *   story     1080 × 1920   a story
 *   og        1200 × 630    the link preview a message thread draws
 *
 * The headline first and almost nothing else (spec §6): the greeting, the template's one
 * line, and where to pull your own. NO NAMES, on any of them — an image gets forwarded
 * further than the link it came with, so nobody's name goes in a picture.
 *
 * Written for Satori, which is not a browser: every element with more than one child is
 * `display: flex`, and the fonts and the photograph are loaded rather than assumed.
 */

export const FORMATS = {
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
  og: { width: 1200, height: 630 },
  /** The maker's card picker. */
  thumb: { width: 360, height: 360 },
} as const
export type Format = keyof typeof FORMATS

/*
  FONTS, fetched once per server instance and kept: Archivo for the type, Caveat for the
  handwritten cards, Space Mono for the receipt. An old Mac user-agent gets TTF from Google,
  which Satori can read; woff2 it cannot.
*/
const fontCache = new Map<string, Promise<ArrayBuffer | null>>()
function googleFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  const key = family + weight
  const hit = fontCache.get(key)
  if (hit) return hit
  const p: Promise<ArrayBuffer | null> = (async (): Promise<ArrayBuffer | null> => {
      try {
        const css = await fetch('https://fonts.googleapis.com/css2?family=' + family.replace(/ /g, '+') + ':wght@' + weight + '&display=swap', {
          headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
        }).then((r) => r.text())
        const url = css.match(/src: url\((https:[^)]+)\) format\('(truetype|opentype)'\)/)?.[1]
        if (!url) return null
        return await fetch(url).then((r) => r.arrayBuffer())
      } catch {
        return null
      }
    })()
  fontCache.set(key, p)
  // A failed fetch is not remembered, so the next card tries again.
  void p.then((v) => v === null && fontCache.delete(key))
  return p
}

/** A light ground wants dark small print. */
function light(hex: string): boolean {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 150
}

/*
  THE TEASER (Sam, 2026-12-19: "make the selected card larger and blurred, then the call to
  action over the top: tap to reveal your Christmas message"). The card blown up to fill the
  link preview and blurred so you can tell there's a picture but not what it says.
*/
const teaserCache = new Map<string, Promise<string | null>>()
function teaser(key: string, source: () => Promise<string | Buffer>, width: number, height: number): Promise<string | null> {
  let p = teaserCache.get(key)
  if (!p) {
    p = (async () => {
      try {
        const sharp = (await import('sharp')).default
        const src = await source()
        const buf = await sharp(typeof src === 'string' ? join(process.cwd(), 'public', src) : src)
          .resize(width, height, { fit: 'cover', position: 'centre' })
          .blur(22)
          .modulate({ brightness: 0.7 })
          .jpeg({ quality: 80 })
          .toBuffer()
        return 'data:image/jpeg;base64,' + buf.toString('base64')
      } catch {
        return null
      }
    })()
    teaserCache.set(key, p)
    void p.then((v) => v === null && teaserCache.delete(key))
  }
  return p
}

const photoCache = new Map<string, Promise<string | null>>()
function photo(path: string): Promise<string | null> {
  let p = photoCache.get(path)
  if (!p) {
    p = readFile(join(process.cwd(), 'public', path), 'base64')
      .then((b) => 'data:image/jpeg;base64,' + b)
      /* A card without its photograph falls back to the colour underneath it. */
      .catch(() => null)
    photoCache.set(path, p)
  }
  return p
}

/*
  JPEG, NOT PNG. A photograph drawn to PNG is 1.5–3.5 MB, and WhatsApp quietly drops a link
  preview much over a few hundred kilobytes — the preview IS the invitation for most people
  who get one. Satori only draws PNG, so it is re-encoded here; if sharp is missing the PNG
  is sent as it is, which is heavier but still a picture.
*/
async function asJpeg(png: Response): Promise<Response> {
  const buf = Buffer.from(await png.arrayBuffer())
  const headers = { 'cache-control': 'public, max-age=86400, immutable' }
  try {
    const sharp = (await import('sharp')).default
    const jpg = await sharp(buf).jpeg({ quality: 78, mozjpeg: true }).toBuffer()
    return new Response(new Uint8Array(jpg), { headers: { ...headers, 'content-type': 'image/jpeg' } })
  } catch {
    return new Response(new Uint8Array(buf), { headers: { ...headers, 'content-type': 'image/png' } })
  }
}

export async function crackerImage(card: Card, format: Format, host: string): Promise<Response> {
  /* Only the link preview carries the sender's name (Sam, 2026-12-19); the pictures made to post never do. */
  return cardImage({ campaign: card.campaign, greeting: card.greeting, template: card.template, from: format === 'og' ? card.senderName : null }, format, host)
}

/**
 * ONE CARD, DRAWN (2026-12-18): the template's look (content/campaigns, CardLook) decides
 * the ground, the art and the type; the layout is shared so every card reads the same way —
 * DUB CLUB, the greeting big, the card's line, where to pull your own. Used by the cards
 * people send (/x/<id>/image) and by the maker's previews (/cracker/card), so what somebody
 * picks is exactly what goes out.
 */
export async function cardImage(
  input: {
    campaign: Campaign
    greeting: string
    template: string
    from?: string | null
    /** Draw the card itself, not the tap-to-reveal teaser (the teaser is drawn from this). */
    plain?: boolean
  },
  format: Format,
  host: string,
): Promise<Response> {
  const { width, height } = FORMATS[format]
  const c = input.campaign
  const g = greetingByKey(c, input.greeting)
  const t = templateById(c, input.template)
  const L = t.look
  const [bold, black, script, mono, bg, wash, tease] = await Promise.all([
    googleFont('Archivo', 700),
    googleFont('Archivo', 800),
    L.script || L.kind === 'letter' ? googleFont('Caveat', 700) : Promise.resolve(null),
    L.kind === 'receipt' ? googleFont('Space Mono', 700) : Promise.resolve(null),
    L.photo ? photo(L.photo) : Promise.resolve(null),
    L.wash ? photo(L.wash) : Promise.resolve(null),
    /*
      Every card's link preview is the teaser (Sam, 2026-12-19, after a card sent on from a
      cracker still went out the old way): Sam's cards blur the picture itself, the drawn
      cards blur their own square card.
    */
    format === 'og' && !input.plain && !L.open
      ? teaser(
          c.id + '/' + t.id + '/' + (L.kind === 'finished' ? '' : g.key),
          L.kind === 'finished' && L.photo
            ? async () => L.photo!
            : async () => Buffer.from(await (await cardImage({ ...input, from: null, plain: true }, 'square', host)).arrayBuffer()),
          width,
          height,
        )
      : Promise.resolve(null),
  ])
  const fonts = [
    ...(bold ? [{ name: 'Archivo', data: bold, weight: 700 as const, style: 'normal' as const }] : []),
    ...(black ? [{ name: 'Archivo', data: black, weight: 800 as const, style: 'normal' as const }] : []),
    ...(script ? [{ name: 'Caveat', data: script, weight: 700 as const, style: 'normal' as const }] : []),
    ...(mono ? [{ name: 'Space Mono', data: mono, weight: 700 as const, style: 'normal' as const }] : []),
  ]
  const hand = script ? 'Caveat' : 'Archivo'

  const wide = format === 'og'
  const tall = format === 'story'
  /* Everything is sized off the short side, so a card reads the same at every shape. */
  const u = Math.min(width, height) / 1080
  const k = wide ? 1.55 : 1
  const pad = Math.round(84 * u * (wide ? 1.2 : 1))
  const greetSize = Math.round((tall ? 190 : 168) * u * k * (wide ? 0.78 : 1))
  const headLen = t.headline.length
  const headBase = L.script ? 78 : headLen > 48 ? 52 : 60
  const headSize = Math.round(headBase * u * k * (wide ? 0.85 : 1))
  /* Each drawing has its own proportions; sized so none reaches into the type below it. */
  const artScale = { menu: 0.74, tram: 0.84, bubbles: 0.88, fish: 0.9, hearts: 0.85, kiss: 0.86, shoes: 0.95, dnd: 0.8, airmail: 0.86, table: 0.86 }[L.art as string] ?? 1
  const artW = Math.round((wide ? 560 : 820) * u * (wide ? 1.2 : 1) * artScale)
  const foot = 'Pull your Portuguese cracker · ' + host
  const center = !wide

  const brand = (colour: string) => (
    <div style={{ display: 'flex', fontSize: Math.round(26 * u * (wide ? 1.4 : 1)), letterSpacing: 6, color: colour, fontWeight: 700 }}>DUB CLUB</div>
  )
  const greeting = (colour: string, family = 'Archivo') => (
    <div style={{ display: 'flex', fontFamily: family, fontSize: greetSize, fontWeight: 800, lineHeight: 1, marginTop: 14 * u, color: colour, letterSpacing: family === 'Archivo' ? -2 : 0, textAlign: center ? 'center' : 'left' }}>
      {g.pt}
    </div>
  )
  const headline = (colour: string, family = L.script ? hand : 'Archivo') => (
    <div
      style={{
        display: 'flex',
        fontFamily: family,
        fontSize: family === 'Caveat' ? Math.round(headSize * 1.15) : headSize,
        fontWeight: 700,
        lineHeight: family === 'Caveat' ? 1.05 : 1.15,
        marginTop: 24 * u,
        color: colour,
        textAlign: center ? 'center' : 'left',
        maxWidth: wide ? width * 0.55 : width - pad * 2,
      }}
    >
      {t.headline}
    </div>
  )
  const footer = (colour: string) => (
    <div style={{ display: 'flex', fontSize: Math.round(26 * u * (wide ? 1.3 : 1)), marginTop: 32 * u, color: colour, fontWeight: 700 }}>{foot}</div>
  )
  /*
    A quiet card (missing someone, someone lost) leads with its line, large and handwritten,
    and lets the greeting step back: it is a card about a person before it is a Christmas one.
  */
  const quietLine = (colour: string) => (
    <div style={{ display: 'flex', fontFamily: hand, fontSize: Math.round(greetSize * (hand === 'Caveat' ? 0.78 : 0.6)), fontWeight: 700, lineHeight: 1, marginTop: 14 * u, color: colour, textAlign: center ? 'center' : 'left', maxWidth: wide ? width * 0.55 : width - pad * 2 }}>
      {t.headline}
    </div>
  )
  const quietGreet = (colour: string) => (
    <div style={{ display: 'flex', fontSize: Math.round(46 * u * k), fontWeight: 800, marginTop: 22 * u, color: colour, letterSpacing: -0.5 }}>{g.pt}</div>
  )
  const textBlock = (colours: { brand: string; greet: string; head: string; foot: string }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: center ? 'center' : 'flex-start', maxWidth: wide ? width * 0.58 : width }}>
      {brand(colours.brand)}
      {t.quiet || L.lineFirst ? quietLine(colours.head) : greeting(colours.greet)}
      {t.quiet || L.lineFirst ? quietGreet(colours.greet) : headline(colours.head)}
      {footer(colours.foot)}
    </div>
  )
  const full = { position: 'absolute' as const, top: 0, left: 0, width, height, display: 'flex' }
  const theArt = art(L, artW, c.theme)

  const who = input.from?.trim() || null
  let body: React.ReactNode
  if (wide && tease) {
    /* The link preview: the card, large and blurred, and the one thing to do — tap. */
    body = (
      <div style={{ ...full, backgroundColor: L.bg }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tease} width={width} height={height} style={{ position: 'absolute', top: 0, left: 0, width, height }} alt="" />
        <div style={{ ...full, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 70px', color: '#ffffff', textAlign: 'center' }}>
          {/* No DUB CLUB here (Sam, 2026-12-19: "it's just a tap"). */}
          <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, color: 'rgba(255,255,255,0.92)' }}>
            {(who ?? 'Someone') + (t.quiet ? ' is thinking of you this Christmas' : ' sent you a Christmas cracker')}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 84, fontWeight: 800, lineHeight: 1, marginTop: 22, letterSpacing: -1, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
            <span>TAP TO REVEAL</span>
            <span style={{ marginTop: 6 }}>YOUR CHRISTMAS</span>
            <span style={{ marginTop: 6 }}>MESSAGE</span>
          </div>
        </div>
      </div>
    )
  } else if (L.kind === 'finished') {
    /*
      SAM'S OWN CARDS: the picture is the card, words and all, so it is shown whole — never
      cropped, nothing written over it — on a blurred wash of itself where the shape is wider.
      The link preview (og) puts the card on the left and says what it is on the right.
    */
    /*
      IN A FRAME (Sam, 2026-12-19: "so they don't get stretched on Insta"). The card is never
      drawn bigger than it was made (740 × 1262), so a story shows it sharp, framed in paper
      on the wash, with where to pull your own underneath, rather than blown up to the edges.
    */
    const ratio = 740 / 1262
    const margin = wide ? 30 : Math.round(48 * u)
    const rim = wide ? 10 : Math.max(5, Math.round(16 * u))
    const below = format === 'story' ? 140 : 0
    const boxW = (wide ? width * 0.4 : width - margin * 2) - rim * 2
    const boxH = height - margin * 2 - rim * 2 - below
    const cardH = Math.round(Math.min(1262, boxH, boxW / ratio))
    const cardW = Math.round(cardH * ratio)
    const card = bg ? (
      <div style={{ display: 'flex', padding: rim, backgroundColor: '#fbf6ea', borderRadius: Math.round(10 * u) + rim, boxShadow: '0 24px 60px rgba(0,0,0,0.45)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bg} width={cardW} height={cardH} style={{ width: cardW, height: cardH, borderRadius: Math.round(10 * u) }} alt="" />
      </div>
    ) : null
    body = (
      <div style={{ ...full, backgroundColor: L.bg }}>
        {wash ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={wash} width={width} height={height} style={{ position: 'absolute', top: 0, left: 0, width, height, objectFit: 'cover' }} alt="" />
        ) : null}
        <div style={{ ...full, flexDirection: wide ? 'row' : 'column', alignItems: 'center', justifyContent: wide ? 'flex-start' : 'center', padding: wide ? `0 ${margin * 2}px` : 0 }}>
          {card}
          {format === 'story' ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 48 }}>
              {brand(L.accent)}
              <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, marginTop: 12, color: 'rgba(255,255,255,0.85)' }}>{foot}</div>
            </div>
          ) : null}
          {wide ? (
            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 64, maxWidth: width - cardW - rim * 2 - margin * 4 - 64, color: '#ffffff' }}>
              {brand(L.accent)}
              <div style={{ display: 'flex', fontSize: 64, fontWeight: 800, lineHeight: 1.05, marginTop: 18, letterSpacing: -1 }}>{t.invite?.head ?? 'Someone’s sent you a Christmas cracker.'}</div>
              <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, lineHeight: 1.2, marginTop: 18, color: 'rgba(255,255,255,0.85)' }}>{t.invite?.sub ?? 'Pull it — there’s Portuguese inside.'}</div>
              {footer('rgba(255,255,255,0.75)')}
            </div>
          ) : null}
        </div>
      </div>
    )
  } else if (L.kind === 'photo') {
    body = (
      <div style={{ ...full, backgroundColor: L.bg }}>
        {bg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bg} width={width} height={height} style={{ position: 'absolute', top: 0, left: 0, width, height, objectFit: 'cover' }} alt="" />
        ) : null}
        <div style={{ ...full, backgroundImage: `linear-gradient(${wide ? '90deg' : '180deg'}, ${L.bg}10 0%, ${L.bg}66 ${wide ? '55%' : '42%'}, ${L.bg}ee 100%)` }} />
        <div style={{ ...full, flexDirection: wide ? 'row-reverse' : 'column', alignItems: 'center', justifyContent: wide ? 'space-between' : 'flex-end', padding: pad, color: L.ink }}>
          {theArt ? <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>{theArt}</div> : null}
          {textBlock({ brand: L.accent, greet: L.greet, head: L.ink, foot: 'rgba(255,255,255,0.8)' })}
        </div>
      </div>
    )
  } else if (L.kind === 'flat') {
    const isTiles = L.art === 'tiles'
    body = (
      <div style={{ ...full, backgroundColor: L.bg }}>
        {isTiles ? <div style={{ ...full }}>{tiles(width, height, L.accent)}</div> : null}
        <div style={{ ...full, flexDirection: wide ? 'row-reverse' : 'column', alignItems: 'center', justifyContent: wide ? 'space-between' : 'space-between', padding: pad, color: L.ink }}>
          {isTiles ? <div style={{ display: 'flex', flex: 1 }} /> : <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>{theArt}</div>}
          <div
            style={{
              display: 'flex',
              ...(isTiles
                ? { backgroundColor: '#fbfaf6', padding: `${Math.round(48 * u)}px ${Math.round(56 * u)}px`, borderRadius: 28 * u, border: `${Math.round(6 * u)}px solid ${L.accent}` }
                : {}),
            }}
          >
            {textBlock({ brand: L.accent, greet: L.greet, head: L.ink, foot: isTiles || light(L.bg) ? 'rgba(26,36,48,0.7)' : 'rgba(255,255,255,0.75)' })}
          </div>
        </div>
      </div>
    )
  } else if (L.kind === 'letter') {
    /* Dear Santa: a handwritten letter on ruled paper, laid on brown wrapping paper, stamped. */
    const sheetW = Math.round(wide ? width * 0.62 : width - pad * 1.6)
    const sheetH = Math.round(wide ? height - pad * 1.2 : height - pad * 2.2)
    const gap = Math.round(56 * u * (wide ? 1.1 : 1))
    body = (
      <div style={{ ...full, backgroundColor: L.bg, alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', position: 'relative', width: sheetW, height: sheetH, transform: 'rotate(-2deg)', boxShadow: '0 20px 40px rgba(0,0,0,0.35)' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: sheetW, height: sheetH, display: 'flex' }}>{ruled(sheetW, sheetH, gap)}</div>
          <div style={{ position: 'absolute', top: 0, left: 0, width: sheetW, height: sheetH, display: 'flex', flexDirection: 'column', padding: `${gap * 1.2}px ${gap * 0.9}px ${gap * 0.8}px ${gap * 2.1}px`, color: L.ink }}>
            <div style={{ display: 'flex', fontFamily: hand, fontSize: Math.round(gap * 1.05), lineHeight: 1 }}>Querido Pai Natal,</div>
            <div style={{ display: 'flex', fontFamily: hand, fontSize: Math.round(gap * 1.15), lineHeight: 1.05, marginTop: gap * 0.5, maxWidth: sheetW * 0.8 }}>
              Please bring me some Portuguese.
            </div>
            <div style={{ display: 'flex', fontFamily: hand, fontSize: Math.round(gap * 0.95), lineHeight: 1.05, marginTop: gap * 0.4, color: '#4a5a75', maxWidth: sheetW * 0.8 }}>
              Actually, leave it with me. I’ve got this.
            </div>
            <div style={{ display: 'flex', flex: 1 }} />
            <div style={{ display: 'flex', fontFamily: 'Archivo', fontSize: Math.round(greetSize * (wide ? 0.62 : 0.72)), fontWeight: 800, color: L.greet, letterSpacing: -1, lineHeight: 1 }}>{g.pt}</div>
            <div style={{ display: 'flex', fontSize: Math.round(22 * u * (wide ? 1.3 : 1)), marginTop: 18 * u, color: 'rgba(36,50,74,0.7)', fontWeight: 700 }}>{foot}</div>
          </div>
          {/* the stamp */}
          <div style={{ position: 'absolute', top: gap * 0.6, right: gap * 0.6, width: gap * 2.1, height: gap * 2.5, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: L.accent, border: `${Math.round(6 * u)}px dashed #fbf6ea`, transform: 'rotate(6deg)' }}>
            <div style={{ display: 'flex', color: '#fbf6ea', fontSize: Math.round(gap * 0.42), fontWeight: 800, letterSpacing: 2 }}>DUB</div>
            <div style={{ display: 'flex', color: '#fbf6ea', fontSize: Math.round(gap * 0.32), fontWeight: 700 }}>CLUB</div>
            <div style={{ display: 'flex', color: '#fbf6ea', fontSize: Math.round(gap * 0.36), fontWeight: 800, marginTop: 4 }}>2027</div>
          </div>
        </div>
      </div>
    )
  } else {
    /* The receipt: My Portuguese, itemised. */
    const paperW = Math.round(wide ? width * 0.46 : Math.min(width - pad * 2.4, 760 * u))
    const m = Math.round(34 * u * (wide ? 1.15 : 1))
    const row = (a: string, b: string, size = m, weight = 700) => (
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: size, fontWeight: weight, marginTop: m * 0.45 }}>
        <span>{a}</span>
        <span>{b}</span>
      </div>
    )
    const dashes = <div style={{ display: 'flex', width: '100%', borderTop: `${Math.max(2, Math.round(3 * u))}px dashed #1a1a1a`, marginTop: m * 0.8 }} />
    const paper = (
      <div style={{ display: 'flex', flexDirection: 'column', width: paperW, transform: 'rotate(-2deg)' }}>
        {receiptEdge(paperW, Math.round(18 * u), false)}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: '#fbfaf6', padding: `${m * 0.6}px ${m * 1.1}px ${m}px`, fontFamily: 'Space Mono', color: L.ink }}>
          <div style={{ display: 'flex', fontSize: m * 1.05, fontWeight: 700, letterSpacing: 4 }}>DUB CLUB</div>
          <div style={{ display: 'flex', fontSize: m * 0.7, marginTop: 4 }}>MY PORTUGUESE, ITEMISED</div>
          {dashes}
          {(L.items ?? []).map(([a, b]) => (
            <div key={a} style={{ display: 'flex', width: '100%' }}>{row(a, b)}</div>
          ))}
          {dashes}
          {row('TOTAL', '3 WORDS', Math.round(m * 1.15))}
          {row('(AND A QUESTION)', '', Math.round(m * 0.7))}
          {dashes}
          <div style={{ display: 'flex', fontFamily: 'Archivo', fontSize: Math.round(greetSize * (wide ? 0.5 : 0.55)), fontWeight: 800, marginTop: m, color: L.accent, letterSpacing: -1 }}>{g.pt}</div>
          <div style={{ display: 'flex', fontSize: m * 0.75, marginTop: m * 0.6, textAlign: 'center' }}>CHANGE DUE: EVERYTHING, IN 2027</div>
        </div>
        {receiptEdge(paperW, Math.round(18 * u), true)}
      </div>
    )
    body = (
      <div style={{ ...full, backgroundColor: L.bg, flexDirection: wide ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', padding: pad }}>
        {paper}
        {wide ? (
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 56 * u, maxWidth: width * 0.4, color: '#fbfaf6' }}>
            {brand(L.accent)}
            <div style={{ display: 'flex', fontSize: Math.round(64 * u * 1.3), fontWeight: 800, lineHeight: 1.05, marginTop: 16 * u, letterSpacing: -1 }}>{t.headline}</div>
            <div style={{ display: 'flex', fontSize: Math.round(34 * u * 1.3), fontWeight: 700, lineHeight: 1.2, marginTop: 18 * u, color: 'rgba(255,255,255,0.8)' }}>Let’s fix that in 2027.</div>
            {footer('rgba(255,255,255,0.7)')}
          </div>
        ) : (
          <div style={{ display: 'flex', fontSize: Math.round(24 * u), marginTop: 36 * u, color: 'rgba(255,255,255,0.75)', fontWeight: 700, fontFamily: 'Archivo' }}>{foot}</div>
        )}
      </div>
    )
  }

  const png = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: 'Archivo', backgroundColor: L.bg }}>
        {body}
      </div>
    ),
    { width, height, ...(fonts.length ? { fonts } : {}) },
  )
  return asJpeg(png)
}
