/**
 * What the weekly harvest found (scripts/events.mts, run by .github/workflows/events.yml).
 *
 * WRITTEN BY A MACHINE AND PUBLISHED WITHOUT A PERSON, on Sam's instruction (2026-12-16:
 * "I don't need to approve events. Just make them happen"). The human check that every other
 * month file had is replaced by three mechanical ones in the harvest, all refusals:
 *
 *   1. a second model pass opens each row's sources and confirms the name, venue and date
 *      from the page itself — a row it cannot confirm is dropped, never guessed;
 *   2. the station must be a real Lisbon metro or train station (lib/harvest/stations.ts),
 *      because a made-up station is somebody walking the wrong way in the dark;
 *   3. the shape must have a template, and the date must be inside the window.
 *
 * Rows arrive here already `verified: true` because those checks are the verification.
 * The JSON is rewritten every week: past rows fall out, new ones arrive, and a row the
 * harvest finds again keeps its id so nobody is alerted about the same night twice.
 */
import type { CalendarRow } from '@/content/calendar'
import rows from './auto.json'

export const LISBON_AUTO: CalendarRow[] = rows as unknown as CalendarRow[]
