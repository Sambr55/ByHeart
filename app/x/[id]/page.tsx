import { notFound } from 'next/navigation'
import { Cracker } from '@/components/campaign/Cracker'
import { getCard } from '@/lib/campaigns'
import { greetingByKey, templateById } from '@/content/campaigns/christmas-cracker'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * A Christmas cracker, opened (2026-12-18). /x/natal is the one anybody can be sent; every
 * other id is somebody's own, with its names and message read from the database here and
 * never carried in the link.
 *
 * The preview a thread draws says the greeting and, since 2026-12-19, the sender's own name
 * if they typed one (Sam's call) — never the recipient's, since a link sent to one person
 * passes through group chats on its way (as app/s/[id] learned).
 */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const card = await getCard(id)
  if (!card) return { title: 'DUB', robots: { index: false } }
  const g = greetingByKey(card.campaign, card.greeting)
  const t = templateById(card.campaign, card.template)
  /* The sender's name where they gave one (Sam, 2026-12-19: "where we say someone, can we use the name"). */
  const who = card.senderName?.trim() || 'Someone'
  const title = t.quiet ? t.headline + ' ' + who + ' is thinking of you this Christmas' : g.pt + ' ' + who + ' sent you a Portuguese Christmas cracker'
  const description = t.quiet
    ? 'A little Portuguese, sent with love.'
    : 'Tap to reveal 🎁'
  /* An invitation card (the group-chat message) says what it is instead of keeping a surprise. */
  if (t.invite) {
    return {
      title: t.invite.title,
      description: t.invite.description,
      robots: { index: false, follow: false },
      openGraph: { title: t.invite.title, description: t.invite.description, type: 'website', siteName: 'DUB CLUB' },
      twitter: { card: 'summary_large_image', title: t.invite.title, description: t.invite.description },
    }
  }
  return {
    title,
    description,
    robots: { index: card.generic, follow: false },
    openGraph: { title, description, type: 'website', siteName: 'DUB CLUB' },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function CrackerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const card = await getCard(id)
  if (!card) notFound()
  return (
    <Cracker
      campaign={card.campaign}
      card={{
        id: card.id,
        greeting: card.greeting,
        template: card.template,
        from: card.senderName,
        to: card.recipientName,
        message: card.message,
        generic: card.generic,
      }}
    />
  )
}
