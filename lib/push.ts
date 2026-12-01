import 'server-only'
import { createECDH } from 'node:crypto'
import webpush from 'web-push'
import { db } from '@/lib/db'

/**
 * Web push.
 *
 * VAPID keys identify us to the push services. Without them the whole feature is off
 * rather than broken — same rule as everything else here, so an unconfigured
 * deployment simply never offers to send anything.
 */

let ready: boolean | null = null

/**
 * WHETHER THE TWO KEYS ARE ONE PAIR (2026-12-01).
 *
 * Sam had never once received the morning line. Every send came back 403 from the push
 * service, and the log said only "Received unexpected response code" — so nothing said
 * why. The commonest reason by far is the two halves of the VAPID key not belonging
 * together: phones subscribe with the PUBLIC key (built into the page), we sign with the
 * PRIVATE one, and if those were pasted from two different generations every push is
 * refused, for everybody, for ever, with no other symptom.
 *
 * So it is checked rather than assumed: the private key derives its own public key, and
 * that has to be the one the phones were given. Nothing secret is logged — a yes or no.
 */
export type PushKeys = 'match' | 'mismatch' | 'unreadable' | 'missing'
export function pushKeys(): PushKeys {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim()
  const priv = process.env.VAPID_PRIVATE_KEY?.trim()
  if (!pub || !priv) return 'missing'
  try {
    const ecdh = createECDH('prime256v1')
    ecdh.setPrivateKey(Buffer.from(priv, 'base64url'))
    return ecdh.getPublicKey().toString('base64url') === pub ? 'match' : 'mismatch'
  } catch {
    return 'unreadable'
  }
}

/** mailto: or https://, which is all Apple and Google accept; never a secret, so safe to describe. */
export function pushSubjectOk(): boolean {
  const subject = (process.env.VAPID_SUBJECT ?? 'mailto:hello@dub.study').trim()
  return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subject) || /^https:\/\/[^\s/]+\.[^\s]+$/.test(subject)
}

export function pushConfigured(): boolean {
  if (ready !== null) return ready
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim()
  const priv = process.env.VAPID_PRIVATE_KEY?.trim()
  if (!pub || !priv) return (ready = false)
  const keys = pushKeys()
  if (keys !== 'match') {
    console.error('[push] VAPID keys ' + keys + ': VAPID_PRIVATE_KEY does not produce NEXT_PUBLIC_VAPID_PUBLIC_KEY, so every push will be refused (403)')
  }
  if (!pushSubjectOk()) console.error('[push] VAPID_SUBJECT must be mailto:someone@domain or an https:// URL')
  try {
    webpush.setVapidDetails((process.env.VAPID_SUBJECT ?? 'mailto:hello@dub.study').trim(), pub, priv)
  } catch (err) {
    console.error('[push] VAPID details refused: ' + (err as Error).message)
    return (ready = false)
  }
  return (ready = true)
}

export type SendResult = 'sent' | 'expired' | 'failed'

/** Which push service, never the address itself: the address is the phone's identity. */
const serviceOf = (endpoint: string) => {
  try {
    return new URL(endpoint).host
  } catch {
    return 'unknown'
  }
}

/** The last refusal's reason, for the test button to show. Per instance, like everything here. */
let lastReason = ''
export const lastPushReason = () => lastReason

export async function sendPush(
  sub: { endpoint: string; p256dh: string; auth: string },
  payload: unknown,
): Promise<SendResult> {
  if (!pushConfigured()) return 'failed'
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload),
      /*
        A TIMEOUT (2026-12-01). Without one a push service that never answers holds the
        request open, and the 8am job sat on one for the whole of its 60 seconds and was
        killed — so everybody after that phone in the list got nothing either.
      */
      { TTL: 60 * 60 * 12, timeout: 10_000 },
    )
    return 'sent'
  } catch (err) {
    // 404 and 410 mean the subscription is dead — the browser was uninstalled or the
    // permission revoked. Anything else is worth retrying tomorrow.
    const e = err as { statusCode?: number; body?: string; message?: string }
    const status = e.statusCode
    if (status === 404 || status === 410) return 'expired'
    /* The push service's own words — Apple says e.g. {"reason":"BadJwtToken"}, Google says
       which credential it did not like. Before, only "unexpected response code" was kept. */
    lastReason = String(status ?? 'no answer') + ' ' + String(e.body ?? e.message ?? '').slice(0, 200).trim()
    console.error('[push] ' + serviceOf(sub.endpoint) + ' ' + lastReason)
    return 'failed'
  }
}

/**
 * TELLING EVERYBODY SOMETHING, WHICH IS THE ONE THING THIS COULD NOT DO.
 *
 * Sam: "We also need a method of pushing these updates to people who have already
 * downloaded the app."
 *
 * The machinery to send a push has been here since 002_push.sql and every piece of it
 * worked — what was missing is the simplest possible caller: one message, to everybody
 * who said yes. The Line sends a sentence a day on a schedule; this is for the handful of
 * times a year there is actually news, and it is deliberately not the same mechanism.
 *
 * A DEAD SUBSCRIPTION IS MARKED RATHER THAN RETRIED FOREVER. The push services answer 404
 * or 410 when somebody has uninstalled or revoked permission, and sendPush already reads
 * that — so a broadcast is also the thing that keeps the table honest, because a list that
 * only ever grows is a list that lies about how many people are reachable.
 *
 * NOBODY IS SENT ANYTHING TWICE. The caller supplies a `tag`, which is recorded against
 * every subscription it reached; sending the same tag again skips those rows. That is what
 * makes a broadcast safe to retry after a failure, which is the condition under which
 * somebody is most likely to press the button twice.
 */
export async function broadcast(opts: {
  title: string
  body: string
  /** Where tapping it goes. A path, so it opens the installed app rather than a browser. */
  url?: string
  /** Stable id for this announcement, so a retry does not send it twice. */
  tag: string
  /** Try it against one subscription first. The only safe way to test a broadcast. */
  dryRun?: boolean
}): Promise<{ sent: number; expired: number; failed: number; skipped: number }> {
  const sql = db()
  const out = { sent: 0, expired: 0, failed: 0, skipped: 0 }
  if (!sql || !pushConfigured()) return out

  const rows = await sql<
    { endpoint: string; p256dh: string; auth: string; sent: string[] }[]
  >`
    select endpoint, p256dh, auth, sent
      from push_subscriptions
     where expired_at is null
     order by created_at asc
     ${opts.dryRun ? sql`limit 1` : sql``}
  `

  for (const row of rows) {
    if (row.sent?.includes(opts.tag)) {
      out.skipped += 1
      continue
    }
    const result = await sendPush(row, {
      title: opts.title,
      body: opts.body,
      url: opts.url ?? '/',
      tag: opts.tag,
    })
    if (result === 'sent') {
      out.sent += 1
      await sql`
        update push_subscriptions
           set sent = array_append(sent, ${opts.tag}), last_line_at = now()
         where endpoint = ${row.endpoint}
      `.catch(() => {})
    } else if (result === 'expired') {
      out.expired += 1
      await sql`
        update push_subscriptions set expired_at = now() where endpoint = ${row.endpoint}
      `.catch(() => {})
    } else {
      out.failed += 1
    }
  }
  return out
}

/** How many phones could be reached right now. The honest number, for the screen. */
export async function reachable(): Promise<number> {
  const sql = db()
  if (!sql) return 0
  try {
    const [row] = await sql<{ n: number }[]>`
      select count(*)::int as n from push_subscriptions where expired_at is null
    `
    return row?.n ?? 0
  } catch {
    return 0
  }
}

/**
 * Something for particular phones — a table's host, its guests — rather than everybody.
 *
 * Only to subscriptions that have this topic on (push_subscriptions.topics), and never
 * the same push id twice to one phone. `build` gets the subscriber's time zone, so a
 * time in the message reads as theirs.
 */
export async function notifyDevices(
  devices: string[],
  topic: 'week' | 'table',
  build: (tz: string) => { id: string; title: string; body: string; url: string; tag: string },
): Promise<number> {
  const sql = db()
  if (!sql || !pushConfigured() || !devices.length) return 0
  const rows = await sql<{ endpoint: string; p256dh: string; auth: string; time_zone: string; sent: string[] }[]>`
    select endpoint, p256dh, auth, time_zone, sent
      from push_subscriptions
     where expired_at is null and device_id = any(${devices}) and ${topic} = any(topics)
  `
  let n = 0
  for (const row of rows) {
    const push = build(row.time_zone)
    if (row.sent?.includes(push.id)) continue
    const result = await sendPush(row, { title: push.title, body: push.body, url: push.url, tag: push.tag })
    if (result === 'sent') {
      n++
      await sql`update push_subscriptions set sent = array_append(sent, ${push.id}) where endpoint = ${row.endpoint}`.catch(() => {})
    } else if (result === 'expired') {
      await sql`update push_subscriptions set expired_at = now() where endpoint = ${row.endpoint}`.catch(() => {})
    }
  }
  return n
}
