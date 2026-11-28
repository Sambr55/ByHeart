import { notFound } from 'next/navigation'
import { connection } from 'next/server'

/*
  THE TESTING CONSOLE STAYS OFF THE LIVE SITE (2026-11-28). /facilitator is for the observer
  running roast tests on a phone in hand: it resets and downloads the device learner. Harmless,
  but a stranger landing on it in production sees the workshop, so production answers 404 and
  preview and local builds keep it.
*/
export default async function FacilitatorLayout({ children }: { children: React.ReactNode }) {
  /* Request time, never build time: a build made without VERCEL_ENV must not bake the page in. */
  await connection()
  if (process.env.VERCEL_ENV === 'production') notFound()
  return children
}
