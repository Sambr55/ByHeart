import 'server-only'
import { db } from '@/lib/db'
import { pushKeys, pushSubjectOk } from '@/lib/push'
import { stripe } from '@/lib/billing'

/**
 * IS DUB WORKING? (2026-12-02)
 *
 * Sam, after a week in which payments had never worked and no notification had ever been
 * delivered: the weakest thing about DUB was not a screen, it was that things broke and
 * nobody found out. This is the finding-out: failures are written down as they happen
 * (mark), and once a day app/api/cron/health runs the checks below and emails ALERT_EMAIL
 * when any fails. Nothing here sends anything to a learner.
 */

export type MarkKind = 'line_run' | 'checkout_error' | 'webhook_error' | 'webhook_signature'

/** Write one down. Never throws: a broken health table must not break a checkout. */
export async function mark(kind: MarkKind, detail?: string): Promise<void> {
  const sql = db()
  if (!sql) return
  await sql`insert into health_marks (kind, detail) values (${kind}, ${detail?.slice(0, 500) ?? null})`.catch(() => {})
}

export interface Check {
  name: string
  ok: boolean
  /** What is wrong and what to do, in words Sam can act on. Never a secret. */
  detail: string
}

const PRICE_SETTINGS = ['STRIPE_PRICE_PRO_MONTHLY', 'STRIPE_PRICE_PRO_ANNUAL', 'STRIPE_PRICE_FOUNDING'] as const

async function stripeChecks(): Promise<Check[]> {
  const out: Check[] = []
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? ''
  const live = key.startsWith('sk_live_') || key.startsWith('rk_live_')
  const test = key.startsWith('sk_test_') || key.startsWith('rk_test_')
  out.push({
    name: 'Stripe key',
    ok: live,
    detail: live
      ? 'Live key in place.'
      : test
        ? 'STRIPE_SECRET_KEY is a TEST key, so nobody can really pay. Replace it with the live rk_live_ key.'
        : 'STRIPE_SECRET_KEY is missing or is not a key (it must start rk_live_ or sk_live_ — an mk_ value is the key’s ID, not the key).',
  })
  const wh = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? ''
  out.push({
    name: 'Stripe webhook secret',
    ok: wh.startsWith('whsec_'),
    detail: wh.startsWith('whsec_') ? 'Set.' : 'STRIPE_WEBHOOK_SECRET must start whsec_ (Stripe → Developers → Webhooks → your endpoint → Signing secret).',
  })

  const s = stripe()
  for (const name of PRICE_SETTINGS) {
    const id = process.env[name]?.trim() ?? ''
    if (!id) {
      // Founding may be switched off on purpose; the other two must exist.
      out.push({ name, ok: name === 'STRIPE_PRICE_FOUNDING', detail: name === 'STRIPE_PRICE_FOUNDING' ? 'Not set (the founding offer is off).' : 'Not set: that plan cannot be bought.' })
      continue
    }
    if (!id.startsWith('price_')) {
      out.push({ name, ok: false, detail: 'Holds "' + id.slice(0, 30) + '", which is not a price ID. Paste the price_… ID from the Stripe product page.' })
      continue
    }
    if (!s || (!live && !test)) {
      out.push({ name, ok: false, detail: 'Cannot be checked without a working Stripe key.' })
      continue
    }
    try {
      const price = await s.prices.retrieve(id)
      const problems = [
        price.active ? '' : 'the price is archived in Stripe',
        price.livemode === live ? '' : 'the price is from ' + (price.livemode ? 'live' : 'test') + ' mode but the key is ' + (live ? 'live' : 'test'),
        price.recurring ? '' : 'the price is one-off, not recurring',
      ].filter(Boolean)
      const amount = price.unit_amount != null ? (price.unit_amount / 100).toFixed(2) + ' ' + price.currency.toUpperCase() : '?'
      out.push({
        name,
        ok: problems.length === 0,
        detail: problems.length ? problems.join('; ') + '.' : amount + ' a ' + (price.recurring?.interval ?? '?') + ', live and active.',
      })
    } catch (err) {
      out.push({ name, ok: false, detail: 'Stripe says: ' + String((err as Error).message).slice(0, 200) })
    }
  }
  return out
}

function pushChecks(): Check[] {
  const keys = pushKeys()
  return [
    {
      name: 'Notification keys',
      ok: keys === 'match',
      detail:
        keys === 'match'
          ? 'The two VAPID keys are a pair.'
          : keys === 'missing'
            ? 'NEXT_PUBLIC_VAPID_PUBLIC_KEY or VAPID_PRIVATE_KEY is not set: no notifications can be sent.'
            : 'VAPID keys ' + keys + ': every notification is being refused. Generate a new pair (npx -y web-push generate-vapid-keys), paste both into Vercel, redeploy.',
    },
    {
      name: 'Notification subject',
      ok: pushSubjectOk(),
      detail: pushSubjectOk() ? 'Fine.' : 'VAPID_SUBJECT must be mailto:someone@domain or an https:// address.',
    },
  ]
}

async function recentChecks(): Promise<Check[]> {
  const sql = db()
  if (!sql) return [{ name: 'Database', ok: false, detail: 'No database connection.' }]
  const rows = (await sql`
    select kind, detail, at from health_marks where at > now() - interval '24 hours' order by at desc
  `.catch(() => null)) as { kind: MarkKind; detail: string | null; at: Date }[] | null
  if (!rows) return [{ name: 'Health log', ok: false, detail: 'Could not read health_marks (has migration 021 run?).' }]

  const out: Check[] = []
  const runs = rows.filter((r) => r.kind === 'line_run')
  const lastRun = runs[0]?.at
  const hoursSince = lastRun ? (Date.now() - new Date(lastRun).getTime()) / 3_600_000 : Infinity
  out.push({
    name: 'Morning line job',
    ok: hoursSince < 3,
    detail: hoursSince < 3 ? 'Ran within the last ' + Math.max(1, Math.round(hoursSince * 60)) + ' minutes.' : 'Has not run in ' + (lastRun ? Math.round(hoursSince) + ' hours' : 'the last day') + '. Check Vercel → the project → Cron Jobs.',
  })
  let sent = 0
  let failed = 0
  for (const r of runs) {
    try {
      const d = JSON.parse(r.detail ?? '{}') as { sent?: number; failed?: number }
      sent += d.sent ?? 0
      failed += d.failed ?? 0
    } catch {
      /* an unreadable row counts for nothing */
    }
  }
  out.push({
    name: 'Morning line delivery',
    ok: failed === 0 || sent > failed,
    detail: sent + ' sent, ' + failed + ' refused in the last day.' + (failed > 0 && sent <= failed ? ' More refused than delivered — the Vercel log has "[push]" lines saying why.' : ''),
  })

  for (const [kind, name, what] of [
    ['checkout_error', 'Checkout', 'checkouts failed'],
    ['webhook_error', 'Stripe webhook', 'Stripe events could not be handled'],
    ['webhook_signature', 'Stripe webhook signature', 'Stripe events were rejected for a bad signature (STRIPE_WEBHOOK_SECRET is probably from the wrong endpoint or mode)'],
  ] as const) {
    const hits = rows.filter((r) => r.kind === kind)
    out.push({
      name,
      ok: hits.length === 0,
      detail: hits.length === 0 ? 'No failures in the last day.' : hits.length + ' ' + what + ' in the last day. Latest: ' + (hits[0].detail ?? '').slice(0, 300),
    })
  }

  // Keep the table small: a fortnight is plenty for a daily check.
  await sql`delete from health_marks where at < now() - interval '14 days'`.catch(() => {})
  return out
}

export async function runChecks(): Promise<Check[]> {
  const [stripeOut, recentOut] = await Promise.all([stripeChecks(), recentChecks()])
  return [...pushChecks(), ...stripeOut, ...recentOut]
}
