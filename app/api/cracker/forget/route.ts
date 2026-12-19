import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Wipe the names and the note on a card (2026-12-19). Asked for from the opened cracker by
 * whoever has the link — in practice the person it was sent to. It can only ever remove
 * things, so the link is all the permission it needs.
 */
export async function POST(request: Request) {
  let body: { id?: string }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const id = String(body.id ?? '')
  if (!/^[a-z0-9]{6,16}$/.test(id)) return NextResponse.json({ ok: false }, { status: 400 })
  const sql = db()
  if (!sql) return NextResponse.json({ ok: false }, { status: 503 })
  await sql`update campaign_cards set sender_name = null, recipient_name = null, message = null where id = ${id}`
  return NextResponse.json({ ok: true })
}
