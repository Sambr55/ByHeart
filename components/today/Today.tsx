'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Wordmark } from '@/components/Wordmark'
import { BottomNav, BottomNavSpace } from '@/components/BottomNav'
import { InviteSheet } from '@/components/invite/InviteSheet'
import { NotAffiliated } from '@/components/NotAffiliated'
import { Walkthrough } from '@/components/Walkthrough'
import { TODAY_WALK } from '@/content/walk'
import { RoomCard } from '@/components/path/RoomCard'
import { pathLevel, pathView, type PathView } from '@/components/path/progress'
import { roomLock } from '@/components/path/locks'
import { useLearner } from '@/engine/useLearner'
import { useNowAfterMount } from '@/engine/useNow'
import { useEntitlements } from '@/engine/useEntitlements'
import { useClub } from '@/engine/useClub'
import { track } from '@/engine/analytics'
import { hasFullAccess } from '@/lib/entitlements'
import { chapterById } from '@/content/chapters'
import { PATH_NAMES, pathPurpose, pathUnits } from '@/content/path'
import { levelKey } from '@/content/level'
import { genreFor } from '@/content/calendar'
import { dropsInFortnight } from '@/content/feed'
import { BAIRROS, KIND_LABEL, gemsIn, type Gem } from '@/content/gems'
import { visibleWalks, walkProgress, type WalkView } from '@/content/walks'
import { said } from '@/content/speaker'
import { vibeCard } from '@/content/feed'
import { ROOTS_BY_FAMILY, type CultureFamily } from '@/content/roots'

/**
 * TODAY — the story of DUB, told as this learner's own journey (2026-12-14, ?today=on).
 *
 * THIRD CUT, and the brief that shaped it. Sam on the second (a stack of feature panels):
 *
 *   "It feels disjointed. I don't think we introduce learning very well — it's not about
 *   10 minutes a day, it's about relevant content to you and your situation in Lisbon. And
 *   all the other features such as walks and events are all things you learn THROUGH. This
 *   needs a substantial redesign to lay out the story of the app and the real and digital
 *   journey a user will go through."
 *
 * So this is not a menu of features. It is one story, top to bottom:
 *
 *   1. THE PROMISE  The Portuguese for the situations you are about to be in, here, and
 *                   then out to use it. The loop that every part of DUB is a case of:
 *                   LEARN IT (on the phone) → SAY IT (out loud, until cold) → LIVE IT (in
 *                   Lisbon).
 *   2. THE JOURNEY  The stages of THIS learner's path, which already follow why they are
 *                   here (content/path.ts: a trip, a season, a move). The current stage is
 *                   open and shows both halves: its lessons, and the real places those
 *                   lessons are for — every gem names the room that trains for it
 *                   (gem.room), and the walks are routes through those gems. Stages behind
 *                   are ticked; stages ahead show what is waiting, places included.
 *   3. LIVE IT NOW  What is on this fortnight, each night with the lessons for it (the
 *                   drop's own situations, as the calendar shows them), and a walk.
 *   4. ALONGSIDE    People to practise with, the Legend, the toolkit.
 *
 * TWO COLOURS, NOT SIX. The panel version gave every feature its own colour, which is what
 * made it read as separate things. Here the colour carries the story instead: azulejo blue
 * is LEARN (the phone), telha is LIVE (the city). Anything on this screen is one or the other.
 *
 * Every block reads the same functions as the screen it points at (pathView, dropsInFortnight,
 * visibleWalks, gemsIn), so this can never show a walk City would not, or a lesson the board
 * would not. It adds no data and no new state.
 */

const LEARN = '#1f5d8c' // azulejo: the phone, the lesson
const LIVE = '#a8492f' // telha: the city, the real thing

/* The references most people already carry, first. Only vibes with a picture and a line show. */
const VIBE_ORDER: CultureFamily[] = [
  'top_gun',
  'james_bond',
  'bridget_jones',
  'duran_duran_lisboa',
  'pulp_fiction',
  'audrey_hepburn',
  'world_of_wizardry',
  'bowie_golden_years',
]

type Stage = PathView['units'][number] & {
  gems: Gem[]
  walks: WalkView[]
  /** Lessons in this stage that can be opened (not behind the paywall). */
  openRooms: number
}

export function Today() {
  const learner = useLearner()
  const now = useNowAfterMount()
  const access = useEntitlements()
  const club = useClub()
  const [inviting, setInviting] = useState(false)
  const [peek, setPeek] = useState<string | null>(null)
  /*
    THE WALK, ONLY WHEN ASKED (?walk=1): from "Show me round first" at the front door, from
    /walkthrough, or from the link under the loop. Decided once on mount, as on Yours.
  */
  const [walking, setWalking] = useState(false)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('walk') === '1') setWalking(true)
  }, [])

  const chapter = learner.chapter ?? 'lisbon'
  const city = chapterById(chapter)
  const gender = learner.profile?.gender ?? null
  const purpose = learner.purpose ?? null
  const story = PATH_NAMES[pathPurpose(purpose)]
  const member = hasFullAccess(access) || access.comped

  /* The same path the board draws (PathHome). */
  const units = useMemo(() => pathUnits(undefined, undefined, purpose), [purpose])
  const view = useMemo(
    () => pathView(learner, units, (id) => roomLock(id, member, purpose), now ?? new Date(0)),
    [learner, units, member, purpose, now],
  )
  const level = useMemo(
    () => pathLevel(view, (id) => (learner.recaps_seen ?? []).includes(levelKey(purpose, id))),
    [view, purpose, learner.recaps_seen],
  )

  /* Each stage with the city it opens up: its places, and the walks through them. */
  const gems = useMemo(() => gemsIn(chapter), [chapter])
  const walks = useMemo(() => visibleWalks(gems), [gems])
  const stages: Stage[] = useMemo(
    () =>
      view.units.map((u) => {
        const ids = new Set(u.unit.rooms.map((r) => r.id))
        const here = gems.filter((g) => ids.has(g.room))
        const hereIds = new Set(here.map((g) => g.id))
        return {
          ...u,
          gems: here,
          walks: walks.filter((w) => w.stops.some((s) => hereIds.has(s.g.id))),
          openRooms: u.nodes.filter((n) => n.state !== 'paid').length,
        }
      }),
    [view, gems, walks],
  )
  const currentIdx = Math.max(
    0,
    level.unit ? stages.findIndex((s) => s.unit.id === level.unit!.id) : stages.length - 1,
  )

  /* Live it now: this fortnight's nights, read after mount (the date is the phone's). */
  const nights = useMemo(() => (now ? dropsInFortnight(chapter, now, now).slice(0, 3) : []), [chapter, now])
  const walkStops = learner.walk_stops ?? []
  const weekendWalk = useMemo(() => {
    const ranked = walks
      .map((v) => ({ v, p: walkProgress(v, walkStops) }))
      .filter((w) => !w.p.complete)
      .sort((a, b) => b.p.done - a.p.done)
    return ranked[0] ?? null
  }, [walks, walkStops])

  /*
    THROUGH WHAT YOU ALREADY LOVE (Sam, 2026-12-14: "a nod to learning from cultural
    reference points you connect with — films, music etc."). The vibes are DUB's side door:
    the line you already carry, turned into the Portuguese for it. The ones this learner
    has played first, then the best-known references.
  */
  const vibes = useMemo(() => {
    const played = new Set(learner.roots_played ?? [])
    const hasPlayed = (f: CultureFamily) => (ROOTS_BY_FAMILY[f] ?? []).some((r) => played.has(r.root_id))
    return VIBE_ORDER.map((f) => ({ f, card: vibeCard(f), mine: hasPlayed(f) }))
      .filter((v): v is { f: CultureFamily; card: NonNullable<ReturnType<typeof vibeCard>> & { kind: 'vibe' }; mine: boolean } =>
        Boolean(v.card && v.card.kind === 'vibe'),
      )
      .sort((a, b) => Number(b.mine) - Number(a.mine))
  }, [learner.roots_played])

  const name = (learner.display_name ?? '').trim().split(/\s+/)[0] || null
  const hour = now?.getHours() ?? 9
  const hello = hour < 12 ? 'Bom dia' : hour < 20 ? 'Boa tarde' : 'Boa noite'
  const saidCold = (learner.proof ?? []).length
  const tablesSat = (learner.tables_sat ?? []).length

  const ask = () => {
    track('today_tool', { tool: 'translate' })
    if (club.open) window.dispatchEvent(new CustomEvent('dub:ask'))
    else window.location.assign('/ask')
  }

  return (
    <main data-testid="today" className="mx-auto flex min-h-svh w-full max-w-md flex-col bg-bg text-fg">
      <header className="bar sticky top-0 z-30 flex items-center gap-3 px-5 py-3">
        <Wordmark mark="club" className="h-8" />
        <div className="min-w-0 flex-1">
          <p className="eyebrow truncate opacity-80">{city.pt} · Hoje</p>
          <p className="display truncate text-lg leading-tight" data-testid="today-hello">
            {hello}
            {name ? ', ' + name : ''}.
          </p>
        </div>
      </header>

      {/* ─── 1. The promise ─────────────────────────────────────────────── */}
      <section data-testid="today-story" className="relative">
        <div className="relative h-64 w-full" data-testid="today-hero">
          <Image src="/hero/lisbon.jpg" alt="A Lisbon street at golden hour, people at café tables on the cobbles." fill priority sizes="448px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 px-5 pb-5 text-white">
            <p lang="pt-PT" className="eyebrow text-white/85">
              {story.pt}
            </p>
            <h1 className="display text-[2rem] leading-[1.1]">{story.title}, in Portuguese.</h1>
          </div>
        </div>
        <div className="px-5 pt-5">
          <p className="text-lg leading-relaxed">
            Not Portuguese in general. The Portuguese for the situations you are about to be in, here in {city.pt} —
            and then out of the phone, to use it.
          </p>
          <ol className="mt-5 grid grid-cols-3 gap-2" data-testid="today-loop">
            <Step n="1" tone={LEARN} title="Learn it" note="The lesson for that situation, on your phone." />
            <Step n="2" tone={LEARN} title="Say it" note="Out loud, until it comes without looking." />
            <Step n="3" tone={LIVE} title="Live it" note="At the counter, on a walk, on a night out." />
          </ol>
          <button
            type="button"
            data-testid="today-show-round"
            onClick={() => {
              track('today_tool', { tool: 'walkthrough' })
              window.scrollTo({ top: 0 })
              setWalking(true)
            }}
            className="tap-target mt-2 inline-flex items-center text-sm"
            style={{ color: LEARN }}
          >
            New here? Show me round →
          </button>
          {/* The film: fifty seconds of what DUB is for, made from these same screens (app/film). */}
          <Link
            href="/film"
            data-testid="today-film"
            onClick={() => track('today_tool', { tool: 'film' })}
            className="tap-target ml-5 mt-2 inline-flex items-center text-sm"
            style={{ color: LEARN }}
          >
            ▶ Watch the film
          </Link>
          {saidCold ? (
            <p className="mt-4 text-sm font-semibold" style={{ color: LIVE }} data-testid="today-proof">
              {saidCold === 1 ? 'One line' : saidCold + ' lines'} said cold so far — that is the number that counts.
            </p>
          ) : null}
        </div>
      </section>

      <div className="flex flex-col gap-10 px-5 pb-10 pt-10">
        {/* ─── 2. The journey ───────────────────────────────────────────── */}
        <section data-testid="today-journey" aria-labelledby="journey-h">
          <SectionHead
            id="journey-h"
            kicker={'O caminho · ' + story.short}
            title={'Your journey through ' + city.pt}
            note="In the order it happens. Each stage: the lessons, then the real places you will use them."
          />
          <ol className="relative mt-6 flex flex-col gap-4">
            {/* The line the stages hang on. */}
            <span aria-hidden className="absolute bottom-4 left-[1.05rem] top-4 w-0.5 bg-line" />
            {stages.map((s, i) => {
              const done = s.done >= s.openRooms && s.openRooms > 0 && i < currentIdx
              const isNow = i === currentIdx
              const open = isNow || peek === s.unit.id
              return (
                <li key={s.unit.id} className="relative pl-12" data-testid={isNow ? 'today-stage-now' : 'today-stage'}>
                  <span
                    aria-hidden
                    className="absolute left-0 top-3 flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold"
                    style={
                      done
                        ? { background: LIVE, borderColor: LIVE, color: '#fff' }
                        : isNow
                          ? { background: LEARN, borderColor: LEARN, color: '#fff' }
                          : { background: 'var(--bg)', borderColor: 'var(--line, #d8cfc0)', color: 'var(--muted, #6b6b6b)' }
                    }
                  >
                    {done ? '✓' : s.unit.n}
                  </span>
                  {open ? (
                    <StageOpen
                      s={s}
                      isNow={isNow}
                      gender={gender}
                      next={isNow && view.next && view.next.unit.id === s.unit.id ? view.next : null}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPeek(s.unit.id)}
                      className="tap-target flex w-full flex-col gap-1 rounded-2xl border border-line bg-bg-elev px-4 py-3 text-left"
                    >
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="display text-xl leading-tight">{s.unit.title}</span>
                        <span lang="pt-PT" className="text-sm text-muted">
                          {s.unit.pt}
                        </span>
                      </span>
                      <span className="text-sm text-muted">
                        {done
                          ? `${s.done} lessons done${s.gems.length ? ' · ' + s.gems.length + ' places to use them' : ''}`
                          : `${s.unit.learn[0]} · ${s.openRooms} lessons${s.gems.length ? ', ' + s.gems.length + ' places' : ''}`}
                      </span>
                    </button>
                  )}
                </li>
              )
            })}
          </ol>
          <Link href="/club" data-testid="today-board" className="tap-target mt-4 inline-block pl-12 text-sm" style={{ color: LEARN }}>
            The whole path, as a board →
          </Link>
        </section>

        {/* ─── 2b. Through what you already love ────────────────────────── */}
        {vibes.length ? (
          <section data-testid="today-vibes" aria-labelledby="vibes-h">
            <SectionHead
              id="vibes-h"
              kicker="Pela cultura"
              title="Learn through what you already love"
              note="A Bond title, a Bridget Jones disaster, “Talk to me, Goose.” The films and music you already carry, turned into the Portuguese for them. Then the reference falls away, and the line is yours."
            />
            <div className="no-scrollbar -mx-5 mt-5 flex gap-3 overflow-x-auto px-5 pb-1">
              {vibes.map(({ f, card, mine }) => (
                <Link
                  key={f}
                  href={'/vibes?open=' + f}
                  data-testid="today-vibe"
                  onClick={() => track('today_tool', { tool: 'vibe:' + f })}
                  className="tap-target relative block w-56 shrink-0 overflow-hidden rounded-3xl"
                >
                  <div className="relative h-64 w-full">
                    <Image src={card.image.src} alt={card.image.alt} fill sizes="224px" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/5" />
                    {mine ? (
                      <span className="eyebrow absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[0.6rem]" style={{ color: LEARN }}>
                        Yours
                      </span>
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 px-4 pb-4 text-white">
                      <span className="eyebrow text-[0.6rem] text-white/80">{card.crate.title}</span>
                      <span className="text-sm italic leading-snug text-white/85">“{card.taste.en}”</span>
                      <span lang="pt-PT" className="display text-lg leading-tight">
                        {card.taste.pt}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <Link href="/vibes" data-testid="today-vibes-all" className="tap-target mt-3 inline-flex items-center text-sm" style={{ color: LEARN }}>
              Pick the ones that are yours →
            </Link>
            <NotAffiliated className="mt-2" />
          </section>
        ) : null}

        {/* ─── 3. Live it, this fortnight ───────────────────────────────── */}
        <section data-testid="today-live" aria-labelledby="live-h">
          <SectionHead
            id="live-h"
            tone={LIVE}
            kicker={'Esta quinzena em ' + city.pt}
            title="Live it this fortnight"
            note="Real things on in the city. Each comes with the lessons for that night, so you arrive able to ask."
          />
          <ul className="mt-5 flex flex-col gap-3">
            {nights.map((d) => {
              const at = new Date(d.on + 'T12:00:00')
              const g = genreFor(d.genre)
              return (
                <li key={d.id} data-testid="today-event" className="overflow-hidden rounded-2xl border border-line bg-bg-elev">
                  <div className="flex items-center gap-4 px-4 pt-4">
                    <span className="flex w-14 shrink-0 flex-col items-center rounded-xl py-1.5 text-white" style={{ background: g?.colour ?? LIVE }}>
                      <span className="text-[0.65rem] font-semibold uppercase tracking-wider">{at.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                      <span className="display text-2xl leading-none">{at.getDate()}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-base font-semibold leading-snug">{d.event}</span>
                      <span className="block truncate text-sm text-muted">
                        {d.place.name}
                        {d.place.area ? ' · ' + d.place.area : ''}
                      </span>
                    </span>
                  </div>
                  {d.situations.length ? (
                    <div className="px-4 pb-4 pt-3">
                      <p className="eyebrow text-[0.6rem]" style={{ color: LEARN }}>
                        Learn it for the night
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {d.situations.map((x) => (
                          <Link
                            key={x.id}
                            href={'/errand/' + x.id}
                            onClick={() => track('today_event', { id: d.id, room: x.id })}
                            className="tap-target inline-flex items-center rounded-full px-3 py-2 text-sm leading-tight text-white"
                            style={{ background: LEARN }}
                          >
                            {x.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="pb-4" />
                  )}
                </li>
              )
            })}
          </ul>
          <Link href="/calendar" data-testid="today-whats-on" className="tap-target eyebrow mt-3 inline-flex rounded-full px-5 py-3 text-sm text-white" style={{ background: LIVE }}>
            Everything on in {city.pt} →
          </Link>

          {weekendWalk ? (
            <Link
              href={'/walk/' + weekendWalk.v.walk.id}
              data-testid="today-walk"
              onClick={() => track('today_walk', { id: weekendWalk.v.walk.id })}
              className="tap-target mt-6 block overflow-hidden rounded-3xl"
            >
              <div className="relative h-56 w-full">
                <Image src="/rooms/lisbon_perdido.jpg" alt="Two walkers on a stone street in an old Lisbon neighbourhood." fill sizes="448px" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-5 pb-5 text-white">
                  <p className="eyebrow text-white/85">
                    A language walk · {BAIRROS.find((x) => x.id === weekendWalk.v.walk.bairro)?.name}
                  </p>
                  <p className="display text-2xl leading-tight">{weekendWalk.v.walk.title}</p>
                  <p className="mt-1 text-sm text-white/90">
                    {weekendWalk.v.stops.length} stops, a line to say at each · ~{weekendWalk.v.minutes} min on foot
                    {weekendWalk.p.done ? ' · ' + weekendWalk.p.done + ' said' : ''}
                  </p>
                </div>
              </div>
            </Link>
          ) : null}
          <Link href="/city" className="tap-target mt-3 inline-block text-sm" style={{ color: LIVE }}>
            All {walks.length} walks, and the map →
          </Link>
        </section>

        {/* ─── 4. Alongside ─────────────────────────────────────────────── */}
        <section data-testid="today-people" aria-labelledby="people-h">
          <SectionHead
            id="people-h"
            tone={LIVE}
            kicker="Conhecer pessoas"
            title="People to practise with"
            note="Everybody here speaks English to each other. A DUB table is a few people who agreed not to, for one evening."
          />
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              href={tablesSat ? '/table' : '/table/new'}
              data-testid="today-table"
              onClick={() => track('today_table')}
              className="tap-target flex flex-col gap-1 rounded-2xl px-4 py-4 text-white"
              style={{ background: LIVE }}
            >
              <span lang="pt-PT" className="text-sm opacity-90">
                Uma mesa
              </span>
              <span className="display text-xl leading-tight">{tablesSat ? 'Your tables' : 'Host a table'}</span>
              <span className="text-xs opacity-90">Five rounds, in a real tasca.</span>
            </Link>
            <button
              type="button"
              data-testid="today-invite"
              onClick={() => {
                track('today_invite')
                setInviting(true)
              }}
              className="tap-target flex flex-col gap-1 rounded-2xl border-2 bg-bg-elev px-4 py-4 text-left"
              style={{ borderColor: LIVE }}
            >
              <span lang="pt-PT" className="text-sm" style={{ color: LIVE }}>
                Um amigo
              </span>
              <span className="display text-xl leading-tight">Bring a friend</span>
              <span className="text-xs text-muted">Two weeks free, for both of you.</span>
            </button>
          </div>
        </section>

        <Link
          href="/legend"
          data-testid="today-legend"
          onClick={() => track('today_tool', { tool: 'legend' })}
          className="tap-target flex flex-col gap-1 rounded-3xl border-2 bg-bg-elev px-5 py-5"
          style={{ borderColor: LEARN }}
        >
          <span lang="pt-PT" className="eyebrow" style={{ color: LEARN }}>
            A tua lenda · Your Legend
          </span>
          <span className="display text-2xl leading-tight">Introduce yourself to anybody</span>
          <span className="text-sm text-muted">
            Who you are, where you are from, why you are here — the conversation every stage starts with. Said cold.
          </span>
        </Link>

        <section data-testid="today-tools" aria-label="Toolkit">
          <p className="eyebrow text-muted">In your pocket</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Tool onClick={ask} testid="today-translate" title="Translate" note="or read a menu" />
            <Tool href="/revise" testid="today-revise" title="Practise" note="what is slipping" />
            <Tool href="/vocab" testid="today-vocab" title="Words" note="everything you can say" />
          </div>
        </section>
      </div>

      <BottomNavSpace />
      <BottomNav />
      {inviting ? <InviteSheet onClose={() => setInviting(false)} /> : null}
      {walking ? (
        <Walkthrough
          steps={TODAY_WALK}
          onDone={() => {
            setWalking(false)
            window.scrollTo({ top: 0 })
          }}
        />
      ) : null}
    </main>
  )
}

/** The current stage (or one tapped open): what you will be able to do, then LEARN IT and LIVE IT. */
function StageOpen({
  s,
  isNow,
  gender,
  next,
}: {
  s: Stage
  isNow: boolean
  gender: 'm' | 'f' | null
  next: PathView['next']
}) {
  const places = s.gems.slice(0, 3)
  return (
    <div className="overflow-hidden rounded-3xl bg-bg-elev shadow-[0_6px_24px_rgba(0,0,0,0.08)]">
      <div className="px-5 pb-4 pt-4" data-testid={isNow ? 'today-stage-head' : undefined}>
        <p className="eyebrow" style={{ color: isNow ? LEARN : undefined }}>
          {/* Named, never numbered: no "stage 2 of 6" to a learner (scripts/quiet-check.mts). */}
          {isNow ? 'You are here' : 'Coming up'}
        </p>
        <h3 className="display mt-1 text-3xl leading-tight">{s.unit.title}</h3>
        <p lang="pt-PT" className="text-base text-muted">
          {s.unit.pt}
        </p>
        <p className="mt-3 text-sm font-semibold">By the end of it you can:</p>
        <ul className="mt-1 flex flex-col gap-1">
          {s.unit.learn.map((l) => (
            <li key={l} className="flex gap-2 text-base leading-snug">
              <span aria-hidden style={{ color: LEARN }}>
                ✓
              </span>
              {l}
            </li>
          ))}
        </ul>
      </div>

      {/* LEARN IT — the phone half */}
      <div className="border-t border-line px-5 py-4" data-testid="today-learn">
        <Half tone={LEARN} label="Learn it" note={`${s.done} of ${s.openRooms} lessons`} />
        <div className="mt-3">
          {next ? (
            <RoomCard room={next.room} tag={next.unit.title} state="next" big />
          ) : (
            <div className="flex flex-wrap gap-2">
              {s.nodes.map((n) => (
                <Link
                  key={n.room.id}
                  href={n.state === 'paid' ? '/pro' : '/errand/' + n.room.id}
                  className="tap-target inline-flex items-center rounded-full border px-3 py-2 text-sm leading-tight"
                  style={n.state === 'done' ? { background: LEARN, borderColor: LEARN, color: '#fff' } : { borderColor: LEARN, color: LEARN }}
                >
                  {n.state === 'done' ? '✓ ' : n.state === 'paid' ? '🔒 ' : ''}
                  {n.room.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* LIVE IT — the city half */}
      {places.length || s.walks.length ? (
        <div className="border-t border-line px-5 py-4" data-testid="today-live-here" style={{ background: LIVE + '0d' }}>
          <Half tone={LIVE} label="Live it" note={`${s.gems.length} places in the city for this stage`} />
          <ul className="mt-3 flex flex-col gap-2">
            {places.map((g) => (
              <li key={g.id}>
                <Link href={'/city?gem=' + g.id} data-testid="today-place" className="tap-target flex flex-col rounded-2xl bg-bg px-4 py-3">
                  <span className="eyebrow text-[0.6rem]" style={{ color: LIVE }}>
                    {KIND_LABEL[g.kind]} · {BAIRROS.find((x) => x.id === g.bairro)?.name}
                  </span>
                  <span className="text-base font-semibold leading-snug">{g.name}</span>
                  <span lang="pt-PT" className="lang text-sm text-accent">
                    “{said(g.line, gender).pt}”
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {s.walks.length ? (
            <Link
              href={'/walk/' + s.walks[0].walk.id}
              className="tap-target mt-3 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-white"
              style={{ background: LIVE }}
            >
              <span>
                <span className="block text-xs opacity-90">A walk through these places</span>
                <span className="display block text-lg leading-tight">{s.walks[0].walk.title}</span>
              </span>
              <span aria-hidden>→</span>
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function SectionHead({ id, kicker, title, note, tone = LEARN }: { id: string; kicker: string; title: string; note: string; tone?: string }) {
  return (
    <div>
      <p lang="pt-PT" className="eyebrow" style={{ color: tone }}>
        {kicker}
      </p>
      <h2 id={id} className="display mt-1 text-3xl leading-tight">
        {title}
      </h2>
      <p className="mt-2 text-base leading-relaxed text-fg/85">{note}</p>
    </div>
  )
}

function Step({ n, tone, title, note }: { n: string; tone: string; title: string; note: string }) {
  return (
    <li className="flex flex-col gap-1 rounded-2xl px-3 py-3 text-white" style={{ background: tone }}>
      <span className="text-xs font-bold opacity-80">{n}</span>
      <span className="display text-lg leading-tight">{title}</span>
      <span className="text-xs leading-snug opacity-90">{note}</span>
    </li>
  )
}

function Half({ tone, label, note }: { tone: string; label: string; note: string }) {
  return (
    <p className="flex items-baseline justify-between gap-2">
      <span className="eyebrow text-sm" style={{ color: tone }}>
        {label}
      </span>
      <span className="text-xs text-muted">{note}</span>
    </p>
  )
}

function Tool({ href, onClick, testid, title, note }: { href?: string; onClick?: () => void; testid: string; title: string; note: string }) {
  const cls = 'tap-target flex flex-col gap-0.5 rounded-2xl border border-line bg-bg-elev px-3 py-3 text-left'
  const body = (
    <>
      <span className="text-base font-semibold leading-tight">{title}</span>
      <span className="text-xs text-muted">{note}</span>
    </>
  )
  return href ? (
    <Link href={href} data-testid={testid} onClick={() => track('today_tool', { tool: testid })} className={cls}>
      {body}
    </Link>
  ) : (
    <button type="button" data-testid={testid} onClick={onClick} className={cls}>
      {body}
    </button>
  )
}
