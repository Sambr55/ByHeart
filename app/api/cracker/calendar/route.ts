import { absoluteUrl } from '@/lib/auth'
import { CHRISTMAS_CRACKER } from '@/content/campaigns/christmas-cracker'

export const runtime = 'nodejs'

/**
 * The 2027 challenge as twelve calendar entries (2026-12-19): the 1st of each month, all
 * day, with a reminder at 9 in the morning. Nothing about the person is asked for or kept —
 * it is the same file for everybody.
 */
const CRLF = '\r\n'
const esc = (v: string) => v.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
/** RFC 5545 lines are folded at 75 octets. */
const fold = (line: string) => {
  const out: string[] = []
  let rest = line
  while (Buffer.byteLength(rest) > 75) {
    let cut = 74
    while (Buffer.byteLength(rest.slice(0, cut)) > 74) cut--
    out.push(rest.slice(0, cut))
    rest = ' ' + rest.slice(cut)
  }
  out.push(rest)
  return out.join(CRLF)
}

export function GET() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const events = CHRISTMAS_CRACKER.challenge.year.flatMap((m, i) => {
    const mm = String(i + 1).padStart(2, '0')
    const url = absoluteUrl('/challenge?s=challenge-' + m.short.toLowerCase() + '&n=calendar')
    return [
      'BEGIN:VEVENT',
      'UID:dub-challenge-2027-' + mm + '@thisisdub.club',
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:2027' + mm + '01',
      'DTEND;VALUE=DATE:2027' + mm + '02',
      'SUMMARY:' + esc(m.m + '’s Portuguese challenge: ' + m.task.replace(/\.$/, '')),
      'DESCRIPTION:' + esc((m.detail ? m.detail + '\n\n' : '') + 'The 2027 challenge with DUB. Start here: ' + url),
      'URL:' + url,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + esc(m.m + '’s challenge starts today'),
      'TRIGGER:PT9H',
      'END:VALARM',
      'END:VEVENT',
    ]
  })
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DUB//2027 challenge//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:DUB 2027 challenge', ...events, 'END:VCALENDAR']
    .map(fold)
    .join(CRLF)
  return new Response(body + CRLF, {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': 'attachment; filename="dub-2027-challenge.ics"',
      'cache-control': 'public, max-age=3600',
    },
  })
}
