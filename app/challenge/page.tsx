import type { Metadata } from 'next'
import { ChallengePage } from '@/components/campaign/ChallengePage'
import { CHRISTMAS_CRACKER } from '@/content/campaigns/christmas-cracker'

/**
 * THE 2027 CHALLENGE, A PLACE TO LAND (review, 2026-12-19). "Start learning now", every
 * challenge email, the calendar entries and the phone notifications used to land on the app's
 * generic front door, which says nothing about the challenge. They land here: this month's
 * challenge first (January: the hundred numbers, each one to hear), the year after it, and
 * the way into the rest of DUB.
 */
export const metadata: Metadata = {
  title: 'The 2027 challenge · DUB',
  description: 'Twelve months, twelve little victories — starting with counting to 100 in January.',
}

export default function Page() {
  return <ChallengePage campaign={CHRISTMAS_CRACKER} />
}
