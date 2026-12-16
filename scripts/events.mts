/**
 * Find what is on in Lisbon for the next eight weeks, check it, and publish it.
 *
 *   npm run events              harvest, verify, rewrite content/calendar/auto.json
 *   npm run events -- --dry     the same, but print instead of writing
 *
 * Run every Monday by .github/workflows/events.yml, which commits the result to main; the
 * merge deploys it, and from then on each row is a drop with its lessons (content/generated.ts)
 * and a morning alert to anybody it suits (lib/push-plan.ts, eventAlert).
 *
 * NOBODY APPROVES A ROW. Sam, 2026-12-16: "I don't need to approve events. Just make them
 * happen." scripts/calendar.mts landed every row unverified for a person to read; this one
 * replaces that person with checks that refuse rather than guess:
 *
 *   GATHER   one model pass with web search writes candidate rows, each with its sources.
 *   VERIFY   a SECOND pass opens those sources and confirms name, venue and date from the
 *            page itself. Unconfirmed is dropped. This is the step the person used to do.
 *   VALIDATE in code: the date is in the window, the shape has a template, the station is a
 *            real one (lib/harvest/stations.ts), there is a source, and it is not a night
 *            the hand-checked months already carry.
 *
 * A short week is a correct week. Nothing here pads.
 */
import { loadEnv } from './env.mjs'
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync, writeFileSync } from 'node:fs'
import type { CalendarRow, Genre } from '../content/calendar'
import { LISBON_2026_10 } from '../content/calendar/lisbon-2026-10'
import { LISBON_2026_11 } from '../content/calendar/lisbon-2026-11'
import { LISBON_2026_12 } from '../content/calendar/lisbon-2026-12'
import { DROP_TEMPLATES, type TemplateKind } from '../content/drop-templates'
import { realStation } from '../lib/harvest/stations'

loadEnv()

const DRY = process.argv.includes('--dry')
const FILE = 'content/calendar/auto.json'
const WEEKS = 8
const MODEL = 'claude-opus-5-5'

const iso = (d: Date) => d.toISOString().slice(0, 10)
const now = new Date()
const from = iso(now)
const to = iso(new Date(now.getTime() + WEEKS * 7 * 86_400_000))

const SHAPES = DROP_TEMPLATES.map((t) => t.kind) as TemplateKind[]
const GENRES: Genre[] = ['rock_pop', 'classical_trad', 'festival', 'annual', 'sport_national', 'sport_local', 'beach_surf']

const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const slug = (s: string) => fold(s).replace(/ /g, '_').slice(0, 40).replace(/_+$/, '')

const existing = JSON.parse(readFileSync(FILE, 'utf8')) as CalendarRow[]
const handChecked = [...LISBON_2026_10, ...LISBON_2026_11, ...LISBON_2026_12]

/* ---------------------------------------------------------------- the model, twice */

const client = new Anthropic()

/**
 * One request, continued through pause_turn, and the text of the final answer.
 *
 * A turn that does twenty searches can stop with pause_turn, which is the server asking to
 * be continued rather than an answer — unhandled, that is a silently short calendar.
 */
async function ask(system: string, prompt: string, tools: Anthropic.Beta.BetaToolUnion[]): Promise<string> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: prompt }]
  for (let turn = 0; turn < 8; turn++) {
    const message = await client.beta.messages
      .stream({
        model: MODEL,
        max_tokens: 64000,
        thinking: { type: 'adaptive' },
        output_config: { effort: 'high' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system,
        tools,
        messages,
      })
      .finalMessage()
    if (message.stop_reason === 'refusal') throw new Error('the model declined: ' + JSON.stringify(message.stop_details))
    if (message.stop_reason !== 'pause_turn') {
      return message.content
        .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
        .map((b) => b.text)
        .join('')
    }
    messages.push({ role: 'assistant', content: message.content })
    process.stderr.write('  … still working\n')
  }
  throw new Error('still pausing after eight turns')
}

/** Tolerant of a fence or a sentence around it, strict about there being JSON at all. */
function json<T>(text: string): T {
  const open = text.indexOf('{')
  const close = text.lastIndexOf('}')
  if (open < 0 || close <= open) throw new Error('no JSON came back:\n' + text.slice(0, 500))
  return JSON.parse(text.slice(open, close + 1)) as T
}

interface Found {
  shape: string
  genre?: string
  on: string
  name: string
  venue: string
  area?: string
  station?: string
  tickets?: string
  sources?: string[]
}

const gatherSystem = [
  'You compile the events calendar for DUB, an app that teaches European Portuguese to people',
  'in Lisbon. Each row becomes a short lesson (finding the venue, getting in, the metro, inviting',
  'a friend) and a morning notification. Learners act on these rows in the real city, so a wrong',
  'date or venue sends a real person to a locked door.',
  '',
  'WINDOW: ' + from + ' to ' + to + ' inclusive. Nothing outside it.',
  '',
  'Search the web and use what you find, never what you remember. Look for, in Lisbon and',
  'within a short train ride (Cascais, Sintra, Oeiras):',
  '  - concert: gigs and classical concerts with a named venue (MEO Arena, Coliseu, CCB,',
  '    Gulbenkian, Culturgest, Capitólio, Campo Pequeno, LAV, Lux, Teatro Tivoli, São Luiz...)',
  '  - match: Benfica, Sporting and Belenenses home games with a confirmed date',
  '  - fado: named fado concerts or fado nights with a date (not a fado house that is open every night)',
  '  - exhibition: exhibitions at MAAT, Gulbenkian, CCB/MAC, Museu Nacional de Arte Antiga, Culturgest...',
  '    For an exhibition, "on" is the CLOSING date, and the name says so: "X at MAAT, until 2 Feb".',
  '    Only exhibitions closing inside the window.',
  '  - festival: festivals, street parties and fairs with a date and a place',
  '',
  'RULES, most important first:',
  '1. If you cannot confirm the date from a page you actually read — the venue, the organiser,',
  '   the club, or an official ticket seller — LEAVE THE ROW OUT. Never infer from a previous year.',
  '2. "station" is the nearest Lisbon metro or CP train station, by its official name',
  '   (e.g. "Oriente", "Restauradores", "Belém", "Colégio Militar", "Cais do Sodré"). If you',
  '   cannot name one with confidence, leave the row out.',
  '3. Names in English as a person would say them: "Benfica v Porto", "Rodrigo Leão at the Coliseu".',
  '4. Spread across the window and across the shapes. 15 to 30 rows. Fewer is fine. Never pad.',
  '5. "sources": the page(s) that prove the date, the venue\'s own first. "tickets": the page that',
  '   sells tickets for this event, if there is one, otherwise omit it.',
  '',
  'Answer with JSON only:',
  '{"rows": [{"shape": "' + SHAPES.join('" | "') + '",',
  '  "genre": "' + GENRES.join('" | "') + '",',
  '  "on": "YYYY-MM-DD", "name": "...", "venue": "...", "area": "...", "station": "...",',
  '  "tickets": "https://...", "sources": ["https://..."]}]}',
].join('\n')

const known = [...handChecked, ...existing]
  .filter((r) => (r.until ?? r.on) >= from)
  .map((r) => '  ' + r.on + ' ' + r.name)
  .join('\n')

console.log('\ngather ' + from + ' → ' + to + '\n')
const found = json<{ rows: Found[] }>(
  await ask(
    gatherSystem,
    'Compile the Lisbon calendar for ' + from + ' to ' + to + '.' +
      (known ? '\n\nAlready in the calendar, so leave these out:\n' + known : ''),
    [{ type: 'web_search_20260209', name: 'web_search', max_uses: 30 }],
  ),
).rows
console.log('  ' + found.length + ' candidates')

/* ---------------------------------------------------------------- validate, in code */

const rejected: { name: string; why: string }[] = []
const candidates: (CalendarRow & { shape: TemplateKind })[] = []
for (const f of found) {
  const no = (why: string) => rejected.push({ name: (f.on ?? '?') + ' ' + (f.name ?? '?'), why })
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.on ?? '')) { no('no usable date'); continue }
  if (f.on < from || f.on > to) { no('outside the window'); continue }
  if (!SHAPES.includes(f.shape as TemplateKind)) { no('no template for "' + f.shape + '"'); continue }
  if (!f.name?.trim() || !f.venue?.trim()) { no('no name or venue'); continue }
  const station = realStation(f.station)
  if (!station) { no('"' + f.station + '" is not a station we know'); continue }
  const sources = (f.sources ?? []).filter((s) => /^https:\/\//.test(s))
  if (!sources.length) { no('nothing vouches for it'); continue }
  const sameNight = (r: CalendarRow) =>
    r.on === f.on && (fold(r.where?.name ?? '') === fold(f.venue) || fold(r.name) === fold(f.name))
  if (handChecked.some(sameNight)) { no('already in a checked month'); continue }
  candidates.push({
    id: 'auto_' + slug(f.name) + '_' + f.on.replace(/-/g, ''),
    chapter: 'lisbon',
    kind: 'event',
    shape: f.shape as TemplateKind,
    ...(GENRES.includes(f.genre as Genre) ? { genre: f.genre as Genre } : {}),
    on: f.on,
    name: f.name.trim(),
    where: { name: f.venue.trim(), ...(f.area ? { area: f.area.trim() } : {}), station },
    purposes: ['visiting', 'staying', 'moving'],
    ...(f.tickets && /^https:\/\//.test(f.tickets) ? { tickets: f.tickets } : {}),
    sources,
    verified: false,
  })
}

/* ---------------------------------------------------------------- verify, by reading */

console.log('\nverify ' + candidates.length + '\n')
const verdicts = candidates.length
  ? json<{ results: { id: string; confirmed: boolean; on?: string; note?: string }[] }>(
      await ask(
        [
          'You check rows for an events calendar before they are published, with nobody after you.',
          'For each row, open its sources with web_fetch (use web_search only if a page will not load)',
          'and confirm, from the page itself: the event exists, it is at that venue, and it is on that',
          'date (for an exhibition: that it CLOSES on that date). Also confirm it has not been',
          'cancelled or postponed.',
          'confirmed is true only if a page you actually read says so. If the page shows a different',
          'date for the same event, set confirmed true and give the right date in "on".',
          'Answer with JSON only: {"results": [{"id": "...", "confirmed": true|false, "on": "YYYY-MM-DD", "note": "..."}]}',
        ].join('\n'),
        JSON.stringify(
          candidates.map((c) => ({ id: c.id, name: c.name, venue: c.where?.name, on: c.on, shape: c.shape, sources: c.sources, tickets: c.tickets })),
          null,
          1,
        ),
        [
          { type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 60 },
          { type: 'web_search_20260209', name: 'web_search', max_uses: 15 },
        ],
      ),
    ).results
  : []

const verified: CalendarRow[] = []
for (const c of candidates) {
  const v = verdicts.find((x) => x.id === c.id)
  if (!v?.confirmed) {
    rejected.push({ name: c.on + ' ' + c.name, why: 'not confirmed from its sources' + (v?.note ? ': ' + v.note : '') })
    continue
  }
  const on = v.on && /^\d{4}-\d{2}-\d{2}$/.test(v.on) ? v.on : c.on
  if (on < from || on > to) {
    rejected.push({ name: c.on + ' ' + c.name, why: 'the real date (' + on + ') is outside the window' })
    continue
  }
  verified.push({ ...c, on, id: on === c.on ? c.id : 'auto_' + slug(c.name) + '_' + on.replace(/-/g, ''), verified: true })
}

/* ---------------------------------------------------------------- merge and write */

/*
  A night found again keeps the id it already had, because the drop's id is what the
  push list remembers: a new id would alert everybody about the same gig twice.
*/
const kept = existing.filter((r) => (r.until ?? r.on) >= from)
const next = [...kept]
let added = 0
for (const row of verified) {
  const i = next.findIndex((r) => r.id === row.id || (r.on === row.on && fold(r.where?.name ?? '') === fold(row.where?.name ?? '')))
  if (i >= 0) next[i] = { ...row, id: next[i].id }
  else {
    next.push(row)
    added++
  }
}
next.sort((a, b) => a.on.localeCompare(b.on) || a.id.localeCompare(b.id))

console.log('\npublished\n')
for (const r of verified) console.log('  ✓ ' + r.on + '  ' + (r.shape ?? '').padEnd(10) + r.name + ' · ' + r.where?.name + ' (' + r.where?.station + ')')
console.log('\nrefused\n')
for (const r of rejected) console.log('  ✗ ' + r.name.slice(0, 60).padEnd(62) + r.why)
console.log(
  '\n' + added + ' new, ' + (verified.length - added) + ' refreshed, ' +
    (existing.length - kept.length) + ' past and removed, ' + next.length + ' in the file\n',
)

if (DRY) console.log('(dry run: nothing written)')
else writeFileSync(FILE, JSON.stringify(next, null, 2) + '\n')
