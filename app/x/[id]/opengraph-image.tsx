import { getCard, genericCard } from '@/lib/campaigns'
import { absoluteUrl } from '@/lib/auth'
import { crackerImage } from '@/lib/cracker-image'
import { CHRISTMAS_CRACKER } from '@/content/campaigns/christmas-cracker'

export const runtime = 'nodejs'
export const contentType = 'image/jpeg'
export const size = { width: 1200, height: 630 }
export const alt = 'A Portuguese Christmas cracker'

/** The link preview (lib/cracker-image.tsx): the sender's name if they gave one, since 2026-12-19. */
export default async function CrackerPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const card = (await getCard(id)) ?? genericCard(CHRISTMAS_CRACKER)
  return crackerImage(card, 'og', new URL(absoluteUrl('/')).host)
}
