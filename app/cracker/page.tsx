import type { Metadata } from 'next'
import { CrackerMaker } from '@/components/campaign/CrackerMaker'
import { CHRISTMAS_CRACKER, activeTemplates } from '@/content/campaigns/christmas-cracker'

/**
 * Make a Christmas cracker (2026-12-18). ?ref=<card> credits the cracker it came from; ?s= tags
 * where the maker was found; ?t=<template> opens on that message (the website's "bring your
 * group chat" sends ?t=groups); ?g=<greeting> opens on that greeting.
 */
export const metadata: Metadata = {
  title: 'Send a Christmas greeting, start your 2027 challenge · DUB CLUB',
  description: 'Feliz Natal! Send someone a Portuguese Christmas cracker — and learn Portuguese together in 2027.',
  openGraph: {
    title: 'Send a Portuguese Christmas cracker',
    description: 'Feliz Natal! Pull it, hear it, say it — then learn Portuguese together in 2027.',
    images: [{ url: '/x/' + CHRISTMAS_CRACKER.genericId + '/image/og.jpg', width: 1200, height: 630 }],
  },
}

export default async function CrackerMakerPage({ searchParams }: { searchParams: Promise<{ ref?: string; s?: string; t?: string; g?: string }> }) {
  const q = await searchParams
  const ref = /^[a-z0-9]{6,16}$/.test(q.ref ?? '') ? q.ref! : null
  const source = (q.s ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24) || null
  const start = activeTemplates(CHRISTMAS_CRACKER).find((x) => x.id === q.t)?.id ?? null
  const greeting = CHRISTMAS_CRACKER.greetings.find((x) => x.key === q.g)?.key ?? null
  return <CrackerMaker campaign={CHRISTMAS_CRACKER} refId={ref} source={source} start={start} startGreeting={greeting} />
}
