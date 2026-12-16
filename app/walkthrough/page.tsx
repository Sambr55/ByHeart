import { redirect } from 'next/navigation'

/**
 * /walkthrough — now the film (2026-12-16).
 *
 * This route used to open the spotlight walk over Today. Its captions sat on top of the
 * circle it drew round each control, and Sam's call was to drop it and let the film do the
 * showing round. The address stays alive, since it was on the front door, in old links and in
 * Sam's festival notes, and it now goes to /film.
 *
 * The walk itself (components/Walkthrough.tsx, content/walk.ts) is still in the code base,
 * but nothing links to it any more.
 */
export default function WalkthroughPage() {
  redirect('/film')
}
