'use client'

import { useEffect, useState } from 'react'

/**
 * FLAGS, FOR TRYING A REDESIGN ON A REAL PHONE BEFORE IT IS EVERYBODY'S (2026-12-14).
 *
 * Sam wants to react to a working screen rather than a description of one, so a new layout
 * goes in behind a flag first. Switched per device:
 *
 *   any page?today=on    turns it on for this phone and remembers it
 *   any page?today=off   turns it off again, and that is remembered too
 *
 * A flag in DEFAULT_ON is on for everybody unless a phone has said off: that is how a
 * trial becomes the product without removing the way back.
 *
 *   today   ON BY DEFAULT since 2026-12-14 (Sam: "push the new dashboard landing to
 *           production", for everyone). The Today tab, and the front door for members.
 *
 * Read after mount: the server render cannot know a phone's flags, and branching on them
 * during that render is the hydration mismatch this codebase keeps writing notes about.
 */
export type Flag = 'today'

const DEFAULT_ON: Flag[] = ['today']

const ON = 'dub.flags'
const OFF = 'dub.flags.off'

function read(key: string): Flag[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(key) ?? '[]') as unknown
    return Array.isArray(v) ? (v.filter((x) => typeof x === 'string') as Flag[]) : []
  } catch {
    return []
  }
}

function write(key: string, flags: Flag[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify([...new Set(flags)]))
  } catch {
    /* No storage: the flag lasts as long as the address that set it. */
  }
}

export function useFlag(flag: Flag): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(flagOn(flag)), [flag])
  return on
}

/** The same answer, outside React: for code already running after mount, like the front door's redirect. */
export function flagOn(flag: Flag): boolean {
  if (typeof window === 'undefined') return false
  /* ?flag=on|off is saved wherever it is read, so a redirect that drops the address keeps it. */
  const asked = new URLSearchParams(window.location.search).get(flag)
  let on = read(ON)
  let off = read(OFF)
  if (asked === 'on') {
    write(ON, (on = [...on, flag]))
    write(OFF, (off = off.filter((f) => f !== flag)))
  }
  if (asked === 'off') {
    write(OFF, (off = [...off, flag]))
    write(ON, (on = on.filter((f) => f !== flag)))
  }
  if (off.includes(flag)) return false
  return DEFAULT_ON.includes(flag) || on.includes(flag)
}
