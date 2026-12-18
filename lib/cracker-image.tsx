import 'server-only'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { CrackerLeft, CrackerRight } from '@/components/campaign/crackerShape'
import { greetingByKey, templateById } from '@/content/campaigns/christmas-cracker'
import type { Card } from '@/lib/campaigns'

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
} as const
export type Format = keyof typeof FORMATS

async function archivo(weight: 700 | 800): Promise<ArrayBuffer | null> {
  try {
    /* An old Mac user-agent gets TTF from Google, which Satori can read; woff2 it cannot. */
    const css = await fetch('https://fonts.googleapis.com/css2?family=Archivo:wght@' + weight + '&display=swap', {
      headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
    }).then((r) => r.text())
    const url = css.match(/src: url\((https:[^)]+)\) format\('(truetype|opentype)'\)/)?.[1]
    if (!url) return null
    return await fetch(url).then((r) => r.arrayBuffer())
  } catch {
    return null
  }
}

let backdrop: string | null | undefined
async function photo(path: string): Promise<string | null> {
  if (backdrop !== undefined) return backdrop
  try {
    backdrop = 'data:image/jpeg;base64,' + (await readFile(join(process.cwd(), 'public', path), 'base64'))
  } catch {
    /* A card without the photograph falls back to the dusk gradient underneath it. */
    backdrop = null
  }
  return backdrop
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
  const { width, height } = FORMATS[format]
  const c = card.campaign
  const g = greetingByKey(c, card.greeting)
  const t = templateById(c, card.template)
  const [bold, black, bg] = await Promise.all([archivo(700), archivo(800), photo(c.theme.backdrop)])
  const fonts = [
    ...(bold ? [{ name: 'Archivo', data: bold, weight: 700 as const, style: 'normal' as const }] : []),
    ...(black ? [{ name: 'Archivo', data: black, weight: 800 as const, style: 'normal' as const }] : []),
  ]

  const wide = format === 'og'
  /* Scale type to the short side so every shape reads at thumbnail size. */
  const unit = Math.min(width, height) / 1080
  const greetSize = Math.round((wide ? 120 : format === 'story' ? 190 : 170) * unit * (wide ? 1.6 : 1))
  const headSize = Math.round((wide ? 40 : 58) * unit * (wide ? 1.6 : 1))
  const crackerW = Math.round((wide ? 420 : 760) * unit * (wide ? 1.3 : 1))

  const png = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          backgroundColor: '#2a1a12',
          backgroundImage: 'linear-gradient(180deg, #f2b467 0%, #b8603a 45%, #2a1a12 100%)',
          fontFamily: 'Archivo',
        }}
      >
        {bg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bg} width={width} height={height} style={{ position: 'absolute', top: 0, left: 0, width, height, objectFit: 'cover' }} alt="" />
        ) : null}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width,
            height,
            display: 'flex',
            backgroundImage: 'linear-gradient(180deg, rgba(20,12,8,0.15) 0%, rgba(20,12,8,0.35) 40%, rgba(20,12,8,0.88) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width,
            height,
            display: 'flex',
            flexDirection: wide ? 'row' : 'column',
            alignItems: 'center',
            justifyContent: wide ? 'space-between' : 'flex-end',
            padding: Math.round((wide ? 56 : 84) * unit * (wide ? 1.3 : 1)),
            color: '#fff',
          }}
        >
          {!wide ? (
            <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <svg width={crackerW} height={Math.round((crackerW * 140) / 400)} viewBox="0 0 400 140">
                <g transform="rotate(-8 200 70)">
                  {CrackerLeft(c.theme)}
                  {CrackerRight(c.theme)}
                </g>
              </svg>
            </div>
          ) : null}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: wide ? 'flex-start' : 'center', maxWidth: wide ? width * 0.62 : width }}>
            <div style={{ display: 'flex', fontSize: Math.round(26 * unit * (wide ? 1.4 : 1)), letterSpacing: 6, color: c.theme.gold, fontWeight: 700 }}>
              DUB CLUB
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: greetSize,
                fontWeight: 800,
                lineHeight: 1,
                marginTop: 18 * unit,
                color: c.theme.paper,
                letterSpacing: -2,
                textAlign: wide ? 'left' : 'center',
              }}
            >
              {g.pt}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: headSize,
                fontWeight: 700,
                lineHeight: 1.2,
                marginTop: 28 * unit,
                textAlign: wide ? 'left' : 'center',
                color: '#fff',
              }}
            >
              {t.headline}
            </div>
            <div style={{ display: 'flex', fontSize: Math.round(28 * unit * (wide ? 1.4 : 1)), marginTop: 36 * unit, color: 'rgba(255,255,255,0.78)', fontWeight: 700 }}>
              {'Pull your Portuguese cracker · ' + host}
            </div>
          </div>
          {wide ? (
            <svg width={crackerW} height={Math.round((crackerW * 140) / 400)} viewBox="0 0 400 140">
              <g transform="rotate(-12 200 70)">
                {CrackerLeft(c.theme)}
                {CrackerRight(c.theme)}
              </g>
            </svg>
          ) : null}
        </div>
      </div>
    ),
    { width, height, ...(fonts.length ? { fonts } : {}) },
  )
  return asJpeg(png)
}
