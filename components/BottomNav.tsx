'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useClub } from '@/engine/useClub'
import { useFlag } from '@/engine/flags'

/**
 * Four places, always there.
 *
 * The burger was eleven destinations behind a tap, ordered by nothing in particular, and
 * it had become the place things went when there was no obvious home for them — Proof,
 * Drops, the Vocab library, membership, feedback, the account, all peers of Dub Club in
 * a flat list. A menu that long is a filing cabinet, and a filing cabinet is where a
 * product hides the fact that it has not decided what matters.
 *
 * So: four. Learning, the city, today, and yours. Everything else is reachable from
 * inside one of them, which is a claim about what those things ARE rather than a way of
 * saving space — Proof and the Vocab library and your Legend are all answers to "what
 * have I got", and that question has a screen now.
 *
 * Not on a lesson. The teaching beats are a held sequence and a persistent bar offering
 * three ways out is an invitation to leave in the middle of the one thing that works.
 */
/*
  ASK takes the third slot, and it is the only tab that is not a place.

  Today was a destination nobody was sent to: nothing schedules the daily line, so the tab
  led to a screen that was usually the same as yesterday. The translator is the opposite —
  it is useful at any moment, on any screen, and was reachable only from a rail on the Club
  and a button that hid whenever that rail appeared.

  It opens a panel rather than navigating, so it is a button in a row of links. That is a
  real inconsistency and the right one: going somewhere and asking for something are
  different acts, and a person who taps ASK does not want to lose the screen they are on.
*/
/*
  VIBES LEFT THE BAR, and the argument for it is the Club itself.

  A tab is for somewhere you go from anywhere. The vibe shelf stopped being that the day
  the Club started carrying vibes in its own feed: an untouched vibe arrives as a card
  where you already are, a played one is in Yours under BEEN THROUGH, and TRY YOUR FIRST
  THREE VIBES and the Profile tiles both open the shelf directly. So the tab was a fifth
  door into a room with four already, and the one most likely to be tapped by accident —
  which is how it came to be reported at all.

  THE ROUTE STAYS. Twelve links point at /vibes, several of them opening one named vibe;
  removing the page would break every one of them. What has gone is the standing invitation
  to browse a shelf, on a product whose whole argument is that the next thing should come to
  you rather than be chosen from a menu.

  Four tabs again: the city, what is on, the tool, your things. The marker divides by
  TABS.length, so it needs nothing done to it — which is the point of having fixed that
  when the fifth arrived.
*/
/*
  THE FIRST TAB IS THE CLUB, not a city.

  It read "Lisbon", which is the one chapter that happens to be open — so the bar named a
  place before anybody had said they were going there, and would have needed editing the
  day Porto opened. The product is Dub Club; the city is a property of the learner's
  chapter, not a fixed label on a control. Reported as: "the use of Lisbon again is clearly
  hard-coding and we are supposed to be being driven by user-selection".

  A constant rather than chapter.city, deliberately. This tab is the CLUB — one club, whose
  contents change with your chapter — and naming it after the current city would be the same
  mistake with an extra lookup in front of it. The city belongs on the screens that are
  about the city, where it is already read from the chapter.
*/
const TABS = [
  /*
    THE FEED IS DISCOVERY, SO IT IS CALLED THAT.

    Sam: "the Home icon bottom left on the Club is not Club but a free scroll mechanic —
    i.e. inspiration."

    He is right and the old label was load-bearing in the wrong direction. The CLUB is
    everything after the Legend — the boards, the inbox, what is on, your own card — and a
    tab named CLUB pointing at one scrolling feed told a member that the feed WAS the club.
    It is the part of it you browse when you have nothing particular in mind.

    So the house becomes a compass and the word becomes FIND. A house means "home", and
    home is now Yours — the screen with your name on it, which is where the welcome lands
    (see components/Club.tsx) and where somebody goes to retrieve rather than to browse.

    FIND rather than INSPIRATION, which is Sam's word for the mechanic and is three
    syllables too long for a tab: the bar is four labels of one word each and the eyebrow
    scale is unforgiving. FIND is what you do there.

    The route is unchanged. /club is still the feed, still carries the welcome ceremony and
    the showcase — this renames a door rather than moving one, which is why it is a two-line
    change and not a restructure.
  */
  {
    href: '/club',
    /*
      Path, not Trip (2026-11-02): the path now follows why you are here — a trip, a season
      or moving — so "Trip" was wrong for two of the three. The testid stays tab-trip so
      the walkthrough and the checks that point at it do not move.
    */
    label: 'Path',
    /* As the note above says — it was never actually set, so the tab was tab-path and the walk's PATH step was dropped (found 2026-12-14). */
    testid: 'tab-trip',
    d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM14.8 9.2l-1.6 4.6-4.6 1.6 1.6-4.6z',
  },
  /*
    What is on, and it belongs next to the city rather than out at the end.

    The bar is the shape of the product: the vibes, the city, the tool, your things. A
    calendar is the city with a date on it, so it sits where the city is.
  */
  {
    /*
      CITY, NOT ON (2026-11-03). The tab is Lisbon like a local now — the map of gems, with
      what's on one tap away at its top — so it is named for the place, and the pin replaces
      the calendar. The test id stays tab-on, as tab-trip did when Trip became Path.
    */
    href: '/city',
    label: 'City',
    testid: 'tab-on',
    d: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  },
  {
    /* TRANSLATE, NOT ASK (Sam, 2026-11-04) — named for what it does. The test id stays tab-ask. */
    href: null,
    label: 'Translate',
    testid: 'tab-ask',
    d: 'M9.1 9a3 3 0 1 1 4 2.8c-.8.3-1.1 1-1.1 1.7v.5M12 17.5h.01',
  },
  { href: '/profile', label: 'Yours', d: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20a8 8 0 0116 0' },
] as const

/*
  TODAY, FIRST, BEHIND ?today=on (2026-12-14). The dashboard trial (components/today): one
  screen showing everything DUB does for you, so the walks and what's on are not two
  scrolls into City. Off, the bar is exactly the four tabs above.
*/
const TODAY_TAB = {
  href: '/today',
  label: 'Today',
  testid: 'tab-today',
  d: 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M8 13h3v3H8z',
} as const

export function BottomNav() {
  const path = usePathname()
  /*
    THE BAR REPORTS ITS OWN HEIGHT, because everything that clears it was guessing.

    --bar-room was `4.5rem + safe-bottom`, a literal written when the bar happened to be
    4.5rem tall. It is 67px now — the icon row and nothing else, which was the whole point
    of the change that made it that. The 5px difference is the sand gap: docks held 72px
    off the bottom, blue filling 67, ground showing between them on every screen with a bar.

    Measured on mount and on resize rather than declared, so the next time the bar's
    contents change nothing else has to be told.
  */
  const bar = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const el = bar.current
    if (!el) return
    const publish = () =>
      document.documentElement.style.setProperty('--bar-h', el.offsetHeight + 'px')
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  /*
    ASK is behind the same door as everywhere else it can be reached from.

    The translator opened on any screen, to anybody, including a device that had just been
    reset — so one of the four tabs handed a stranger the paid tool while the other three
    were arguing for it. Routing to the explainer rather than opening and bouncing: a panel
    that appears and refuses is worse than a screen that says what this is.
  */
  const club = useClub()
  const router = useRouter()
  /*
    One rule for every tab, rather than one rule per tab and one of them showing.

    Each tab used to draw its own marker and the others drew nothing, so moving between
    them was a marker vanishing here and a different one appearing there — two events for
    one movement, which is what makes a bar read as four separate buttons instead of one
    object with a position in it. A single element that slides says the thing that is
    actually true: you are somewhere on this bar, and now you are somewhere else on it.

    -1 while the route is not one of the four (a lesson, a Legend card): the marker leaves
    rather than sitting under a tab nobody is on.
  */
  /*
    The shelf is not a tab any more, so neither is the route that used to stand in for it.

    This also matched '/' to the Vibes tab, because the front door led there. With Vibes
    gone the marker simply leaves on a route that is not one of the four, which is what it
    already does on a lesson or a Legend card — see the note above.
  */
  /*
    EVERY SCREEN BELONGS TO A TAB (2026-11-03). Exact matches only left the bar blank on a
    room, a practice, the Legend or the library — and a bar with nothing lit is a map with
    no "you are here", which is most of what "I get lost in my own app" meant.
  */
  const today = useFlag('today')
  const tabs = today ? [TODAY_TAB, ...TABS] : TABS
  const plain = tabFor(path ?? '')
  const onToday = (path ?? '') === '/today'
  const hereIndex = today ? (onToday ? 0 : plain < 0 ? -1 : plain + 1) : onToday ? -1 : plain

  return (
    <nav
      ref={bar}
      data-testid="bottom-nav"
      aria-label="Where to go"
      /*
        pb accounts for the home indicator. Without it the last row of a scrolling page
        sits under the bar on every modern iPhone, which is the single most common way a
        bottom bar goes wrong.
      */
      /* The home-indicator clearance is on .bar.nav-bar in globals.css, with the rest of
         the inset handling, so there is one place the phone's furniture is described. */
      className="bar nav-bar fixed inset-x-0 bottom-0 z-50 flex"
    >
      {/*
        The marker itself, positioned by which tab is current. Transform rather than left,
        so it is one compositor property and cannot reflow the bar it sits in.
      */}
      <span
        aria-hidden
        data-testid="nav-marker"
        className="pointer-events-none absolute left-0 top-0 h-1 rounded-full bg-[color:var(--accent)] transition-transform duration-[260ms]"
        style={{
          width: '2.5rem',
          transform:
            hereIndex < 0
              ? 'translateX(-4rem)'
              : /*
                   Divided by the number of tabs, not by four.

                   The 4 was correct for as long as there were four, and a fifth was added
                   for the calendar — so the marker sat off-centre on /vibes, over ASK on
                   /calendar, and entirely off-screen on /profile. The label styling and
                   aria-current stayed right, which is why it read as a stray dash rather
                   than as broken navigation.
                 */
                'translateX(calc(' +
                (hereIndex * 100 + 50) +
                'vw / ' +
                tabs.length +
                ' - 1.25rem))',
          opacity: hereIndex < 0 ? 0 : 1,
        }}
      />
      {tabs.map((t, i) => {
        const here = i === hereIndex
        /*
          One tab is a button, so the row is built from a shared set of props rather than
          from two copies of the same markup that will drift apart the first time anybody
          changes the type scale.
        */
        const shared = {
          'aria-current': here ? ('page' as const) : undefined,
          'data-testid': ('testid' in t && t.testid) || 'tab-' + t.label.toLowerCase(),
          /*
            White on blue, and the current tab is the WHITEST thing on it.

            The old bar was the page ground with a blue tint on one label, which read as
            recessive — a bar you have to look for is not a permanent navigation, it is a
            footer. On a saturated ground the difference between here and not-here is
            opacity and weight rather than hue, which survives both themes without a second
            colour to keep in step.
          */
          className:
            'tap-target relative flex flex-1 flex-col items-center justify-center gap-1 py-3 transition ' +
            (here ? 'text-accent' : 'text-muted'),
        }
        const inside = (
          <>
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={here ? 2 : 1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={t.d} />
            </svg>
            <span className="text-[0.6rem] uppercase tracking-wider">{t.label}</span>
          </>
        )
        return t.href ? (
          <Link key={t.label} href={t.href} {...shared}>
            {inside}
          </Link>
        ) : (
          <button
            key={t.label}
            type="button"
            aria-label="How do I say something"
            onClick={() => {
              if (club.open) window.dispatchEvent(new CustomEvent('dub:ask'))
              else router.push('/ask')
            }}
            {...shared}
          >
            {inside}
          </button>
        )
      })}
    </nav>
  )
}

/**
 * The room the bar leaves. Sits at the foot of a scrolling page so its last line is
 * readable rather than tucked behind the nav.
 *
 * Collapses to nothing when the page it is on has a dock.
 *
 * A dock IS the clearance — it is sticky 4.5rem off the bottom and holds itself above the
 * bar — and it can only rest there if nothing sits under it in the flow. A spacer under one
 * pushes it up by the spacer's height plus the column's gap, which put the Legend's SAVE IT
 * 136px off the bottom while every other button in the product sat at 72. Screens that
 * switch between docked and undocked views (the Legend deck against a Legend card) cannot
 * make that decision at the call site without threading state through for it, so the CSS
 * makes it: :has() asks whether this page has a dock, which is exactly the question.
 */
export function BottomNavSpace() {
  return <div aria-hidden className="nav-clear shrink-0" />
}

/** Which of the four tabs a route lives under: Path 0, On 1, Ask 2, Yours 3; -1 for none. */
export function tabFor(path: string): number {
  const under = (...roots: string[]) => roots.some((r) => path === r || path.startsWith(r + '/'))
  if (under('/city', '/walk', '/club/feed', '/calendar', '/drops')) return 1
  if (under('/club', '/path', '/errand', '/revise', '/opener')) return 0
  if (under('/ask')) return 2
  if (under('/profile', '/legend', '/vocab', '/proof', '/settings', '/account', '/inbox', '/noticed', '/table', '/line', '/pro')) return 3
  return -1
}
