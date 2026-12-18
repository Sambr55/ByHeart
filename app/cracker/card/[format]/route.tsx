import { notFound } from 'next/navigation'
import { CHRISTMAS_CRACKER } from '@/content/campaigns/christmas-cracker'
import { FORMATS, cardImage, type Format } from '@/lib/cracker-image'

export const runtime = 'nodejs'

/**
 * A card before it is made: /cracker/card/thumb.jpg?t=<template>&g=<greeting>. The maker's
 * picker and preview draw from here, with the same renderer as the card that is sent, so
 * what somebody picks is what goes out. No names or message: those are never in a picture.
 */
export async function GET(request: Request, { params }: { params: Promise<{ format: string }> }) {
  const { format } = await params
  const shape = format.replace(/\.(jpe?g|png)$/, '') as Format
  if (!(shape in FORMATS)) notFound()
  const q = new URL(request.url).searchParams
  return cardImage({ campaign: CHRISTMAS_CRACKER, greeting: q.get('g') ?? '', template: q.get('t') ?? '' }, shape, new URL(request.url).host)
}
