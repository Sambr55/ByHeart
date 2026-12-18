import { notFound } from 'next/navigation'
import { getCard } from '@/lib/campaigns'
import { FORMATS, crackerImage, type Format } from '@/lib/cracker-image'

export const runtime = 'nodejs'

/** The social image for a cracker, in any of the four shapes (lib/cracker-image.tsx). */
export async function GET(request: Request, { params }: { params: Promise<{ id: string; format: string }> }) {
  const { id, format } = await params
  const shape = format.replace(/\.(jpe?g|png)$/, '') as Format
  if (!(shape in FORMATS)) notFound()
  const card = await getCard(id)
  if (!card) notFound()
  return crackerImage(card, shape, new URL(request.url).host)
}
