import { db } from '@/lib/db'
import { challengeTokenValid } from '@/lib/unsubscribe'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Stop the 2027 challenge emails (2026-12-19). One tap from any email, no sign-in: the link
 * is signed for that one pledge (lib/unsubscribe.ts). The address is deleted in the same
 * statement — that is what the email and the privacy policy promise. POST is the one-click
 * unsubscribe a mail app sends from List-Unsubscribe-Post.
 *
 * Opening the link only asks (review, 2026-12-19): work mail scanners fetch every link in an
 * email, and a GET that unsubscribed would quietly take people off. The page's button POSTs.
 */
function valid(request: Request): boolean {
  const q = new URL(request.url).searchParams
  return /^\d+$/.test(q.get('p') ?? '') && challengeTokenValid(q.get('p') ?? '', q.get('t') ?? '')
}
async function stop(request: Request): Promise<boolean> {
  const q = new URL(request.url).searchParams
  const id = q.get('p') ?? ''
  const token = q.get('t') ?? ''
  if (!/^\d+$/.test(id) || !challengeTokenValid(id, token)) return false
  const sql = db()
  if (!sql) return false
  await sql`update campaign_pledges set email = null, unsubscribed_at = now() where id = ${Number(id)}`
  return true
}

function page(ok: boolean, ask = false): Response {
  const head = ask ? 'Stop the challenge emails?' : ok ? 'Done — no more challenge emails.' : 'That link didn’t work.'
  const body = ask
    ? 'One tap and we’ll delete your email address. You stay counted in the 2027 challenge.<form method="post" style="margin-top:20px"><button type="submit" style="background:#1f5d8c;color:#fff;border:0;border-radius:999px;padding:14px 26px;font-size:15px;font-weight:700">Unsubscribe</button></form>'
    : ok
    ? 'We’ve deleted your email address. You’re still counted in the 2027 challenge, and you can always add the dates to your calendar instead.'
    : 'It may have been copied only in part. Reply to any of our emails and we’ll take you off by hand.'
  return new Response(
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>DUB</title>
<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:30rem;margin:15vh auto;padding:0 24px;color:#14243a">
<p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#888">DUB</p>
<h1 style="font-size:26px;line-height:1.2">${head}</h1><p style="font-size:16px;line-height:1.55;color:#444">${body}</p>
<p><a href="/" style="color:#1f5d8c">Go to DUB</a></p></div>`,
    { status: ok ? 200 : 400, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
  )
}

export async function GET(request: Request) {
  return valid(request) ? page(true, true) : page(false)
}

/* The page's button and a mail app's one-click both land here; either way it's done. */
export async function POST(request: Request) {
  return page(await stop(request))
}
