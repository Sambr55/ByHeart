import 'server-only'

/**
 * Transactional email.
 *
 * Resend if RESEND_API_KEY is set, otherwise the link goes to the server log and,
 * when AUTH_DEBUG_LINKS is on, back to the caller. That fallback is what lets a
 * facilitated test session work before any email domain has been verified: Sam
 * can read the link off /admin and hand it over.
 *
 * AUTH_DEBUG_LINKS must never be set in production with real users. `sendable()`
 * is what the sign-in route uses to decide whether to admit that.
 */

const FROM = process.env.EMAIL_FROM ?? 'DUB <hello@dub.study>'

export function sendable(): boolean {
  return Boolean(process.env.RESEND_API_KEY)
}

export function debugLinksOn(): boolean {
  return process.env.AUTH_DEBUG_LINKS === '1'
}

interface Mail {
  to: string
  subject: string
  text: string
  html: string
  /** Extra headers — the nudge email's List-Unsubscribe pair. */
  headers?: Record<string, string>
}

async function deliver(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.log('[email:undelivered] ' + mail.to + ' — ' + mail.subject + '\n' + mail.text)
    return false
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: mail.to, subject: mail.subject, text: mail.text, html: mail.html, ...(mail.headers ? { headers: mail.headers } : {}) }),
    })
    if (!res.ok) {
      console.error('[email:failed] ' + res.status + ' ' + (await res.text()).slice(0, 300))
      return false
    }
    return true
  } catch (err) {
    console.error('[email:threw]', err)
    return false
  }
}

/** The tone here is the product's tone. It is the first thing a new person reads. */
/**
 * THE SIGN-IN EMAIL: a code first, the link second (2026-11-05). On an iPhone the link opens
 * in Safari rather than the installed app, so the code — typed into the app itself — is the
 * way in that works everywhere. The link stays for a laptop.
 */
export async function sendLoginLink(to: string, url: string, code?: string): Promise<boolean> {
  const spaced = code ? code.slice(0, 3) + ' ' + code.slice(3) : null
  const text =
    (spaced ? 'Your DUB code: ' + spaced + '\n\nType it into DUB where you asked for it.\n\nOr open this link on the same device:\n' : 'Here is your way in.\n\n') +
    url +
    '\n\nThe code and the link work once and expire in twenty minutes. If you did not ask for them, ' +
    'nothing has happened and you can ignore this.\n\n— DUB'

  const html = `<!doctype html>
<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:34rem;margin:0 auto;padding:32px 24px;color:#111">
  <p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#888;margin:0 0 24px">DUB</p>
  ${
    spaced
      ? `<h1 style="font-size:22px;line-height:1.2;margin:0 0 12px">Your code</h1>
  <p style="font-size:40px;letter-spacing:.18em;font-weight:700;margin:0 0 12px;font-family:ui-monospace,Menlo,monospace">${spaced}</p>
  <p style="font-size:16px;line-height:1.55;color:#444;margin:0 0 28px">Type it into DUB, where you asked for it.</p>
  <p style="font-size:14px;line-height:1.55;color:#666;margin:0 0 12px">Or, on the same device:</p>`
      : `<h1 style="font-size:26px;line-height:1.2;margin:0 0 16px">Here is your way in.</h1>
  <p style="font-size:16px;line-height:1.55;color:#444;margin:0 0 28px">One tap and you are back where you left off.</p>`
  }
  <p style="margin:0 0 28px">
    <a href="${url}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:14px;letter-spacing:.08em;text-transform:uppercase">Open DUB</a>
  </p>
  <p style="font-size:13px;line-height:1.5;color:#888;margin:0">
    The code and the link work once and expire in twenty minutes. If you did not ask for them,
    nothing has happened and you can ignore this.
  </p>
</div>`

  return deliver({ to, subject: spaced ? 'Your DUB code: ' + spaced : 'Your DUB link', text, html })
}

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * THE "IT'S BEEN A WEEK" EMAIL (2026-11-09) — only to people who ticked it (users.nudge_email),
 * at most one a week (lib/nudge.ts). Their next room, one of its lines with the English,
 * what is on in their city this week, and a one-tap way to stop. The subject is the room,
 * not a guilt trip: what is waiting, not how long they have been gone.
 */
export async function sendNudgeEmail(o: {
  to: string
  name: string | null
  room: string
  pt: string
  en: string
  roomUrl: string
  city: string
  on: { event: string; when: string; url: string }[]
  unsubscribeUrl: string
}): Promise<boolean> {
  const hi = o.name ? 'Olá, ' + o.name + '.' : 'Olá.'
  const onText = o.on.length ? '\n\nOn in ' + o.city + ' this week:\n' + o.on.map((x) => '· ' + x.event + ' — ' + x.when).join('\n') : ''
  const text =
    hi + ' Your next room is waiting: ' + o.room + '.\n\n' + o.pt + '\n' + o.en + '\n\nPick up where you left off: ' + o.roomUrl + onText +
    '\n\n— DUB\n\nYou asked for these when you go quiet for a week. Stop them: ' + o.unsubscribeUrl
  const onHtml = o.on.length
    ? `<p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f5d8c;margin:32px 0 8px">On in ${esc(o.city)} this week</p>` +
      o.on.map((x) => `<p style="font-size:15px;line-height:1.5;margin:0 0 6px"><a href="${esc(x.url)}" style="color:#14243a">${esc(x.event)}</a> <span style="color:#888">· ${esc(x.when)}</span></p>`).join('')
    : ''
  const html = `<!doctype html>
<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:34rem;margin:0 auto;padding:32px 24px;color:#14243a">
  <p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#888;margin:0 0 24px">DUB</p>
  <h1 style="font-size:26px;line-height:1.2;margin:0 0 8px">${esc(hi)}</h1>
  <p style="font-size:16px;line-height:1.55;color:#444;margin:0 0 24px">Your next room is waiting: <strong>${esc(o.room)}</strong>.</p>
  <div style="border:2px solid #1f5d8c;border-radius:16px;padding:18px 20px;margin:0 0 24px;background:#fbf6ec">
    <p lang="pt-PT" style="font-size:22px;line-height:1.3;color:#1f5d8c;margin:0 0 6px">${esc(o.pt)}</p>
    <p style="font-size:15px;line-height:1.5;color:#555;margin:0">${esc(o.en)}</p>
  </div>
  <p style="margin:0 0 8px">
    <a href="${esc(o.roomUrl)}" style="display:inline-block;background:#1f5d8c;color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:14px;letter-spacing:.08em;text-transform:uppercase">Pick up where you left off</a>
  </p>
  ${onHtml}
  <p style="font-size:12px;line-height:1.5;color:#999;margin:36px 0 0">
    You asked for this email if you went quiet for a week. Never more than one a week.
    <a href="${esc(o.unsubscribeUrl)}" style="color:#999">Stop these emails</a>.
  </p>
</div>`
  return deliver({
    to: o.to,
    subject: 'Your next room: ' + o.room,
    text,
    html,
    headers: { 'List-Unsubscribe': '<' + o.unsubscribeUrl + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  })
}

/**
 * THE JANUARY REMINDER, once, to people who said "count me in" on a Christmas cracker and
 * left an address for exactly this (2026-12-18, app/api/cron/pledge). The address is cleared
 * once it is sent, so there is nothing to unsubscribe from: this is the only one.
 */
/**
 * THE 2027 CHALLENGE EMAILS (2026-12-18, monthly since 2026-12-19).
 *
 * Treated as marketing whatever they are (Sam agreed, 2026-12-19): opt-in only, consent kept,
 * unsubscribe in each, the sender named — and only ever the month's challenge, never an offer.
 *
 * January's carries the first ten numbers. A monthly subscriber's every email ends with the
 * reason they are getting it and a one-tap unsubscribe (also as List-Unsubscribe, so a mail
 * app can show its own button); an old one-off row's says it is the only one.
 */
function challengeFooter(o: { unsubscribe: string | null }): { text: string; html: string } {
  if (!o.unsubscribe) {
    const t = 'You asked for this one email when you pulled a Christmas cracker. It’s the only one, and your address has now been deleted.'
    return { text: t, html: esc(t) }
  }
  const t = 'You asked for the 2027 challenge emails — one on the 1st of each month — when you pulled a Christmas cracker. Not a DUB account, nothing else.'
  /* Who is writing, and how to reach a person (2026-12-19: treated as marketing, so said). */
  const who = 'DUB is made and run by Sam Brownfield, United Kingdom · hello@thisisdub.club'
  return {
    text: t + '\nUnsubscribe (one tap, and we delete your address): ' + o.unsubscribe + '\n' + who,
    html: esc(t) + ` <a href="${esc(o.unsubscribe)}" style="color:#999">Unsubscribe</a> — one tap, and we delete your address.<br>${esc(who)}`,
  }
}

function unsubscribeHeaders(url: string | null): Record<string, string> | undefined {
  return url ? { 'List-Unsubscribe': '<' + url + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined
}

export async function sendPledgeReminder(o: { to: string; head: string; numbers: { pt: string; en: string }[]; url: string; unsubscribe?: string | null }): Promise<boolean> {
  const foot = challengeFooter({ unsubscribe: o.unsubscribe ?? null })
  const list = o.numbers.map((x) => x.en + ' · ' + x.pt).join('\n')
  const text =
    'Feliz Ano Novo! Happy New Year.\n\n' + o.head + ' Today: the first ten.\n\n' + list +
    '\n\nSay each one out loud, then start here: ' + o.url +
    '\n\n— DUB\n\n' + foot.text
  const rows = o.numbers
    .map((x) => `<tr><td style="padding:4px 16px 4px 0;color:#888;font-size:15px">${esc(x.en)}</td><td lang="pt-PT" style="padding:4px 0;color:#1f5d8c;font-size:20px">${esc(x.pt)}</td></tr>`)
    .join('')
  const html = `<!doctype html>
<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:34rem;margin:0 auto;padding:32px 24px;color:#14243a">
  <p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#888;margin:0 0 24px">DUB · The 2027 challenge · January</p>
  <h1 lang="pt-PT" style="font-size:28px;line-height:1.2;margin:0 0 4px">Feliz Ano Novo!</h1>
  <p style="font-size:15px;color:#888;margin:0 0 20px">Happy New Year.</p>
  <p style="font-size:16px;line-height:1.55;color:#444;margin:0 0 20px">${esc(o.head)} Today: the first ten. Say each one out loud.</p>
  <div style="border:2px solid #1f5d8c;border-radius:16px;padding:14px 20px;margin:0 0 24px;background:#fbf6ec"><table style="border-collapse:collapse">${rows}</table></div>
  <p style="margin:0 0 8px">
    <a href="${esc(o.url)}" style="display:inline-block;background:#1f5d8c;color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:14px;letter-spacing:.08em;text-transform:uppercase">Start counting</a>
  </p>
  <p style="font-size:12px;line-height:1.5;color:#999;margin:36px 0 0">${foot.html}</p>
</div>`
  return deliver({ to: o.to, subject: 'Feliz Ano Novo! Day one: um, dois, três…', text, html, headers: unsubscribeHeaders(o.unsubscribe ?? null) })
}

/** February to December: the month's challenge, the day it starts. */
export async function sendChallengeMonth(o: { to: string; month: string; task: string; detail?: string; url: string; unsubscribe: string; last: boolean }): Promise<boolean> {
  const foot = challengeFooter({ unsubscribe: o.unsubscribe })
  const tail = o.last ? '\n\nThis is the last one — after today we delete your address. Obrigado for doing this with us.' : ''
  const text =
    o.month + '’s challenge: ' + o.task + (o.detail ? '\n\n' + o.detail : '') +
    '\n\nStart here: ' + o.url + tail + '\n\n— DUB\n\n' + foot.text
  const html = `<!doctype html>
<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:34rem;margin:0 auto;padding:32px 24px;color:#14243a">
  <p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#888;margin:0 0 24px">DUB · The 2027 challenge · ${esc(o.month)}</p>
  <h1 style="font-size:28px;line-height:1.2;margin:0 0 16px">${esc(o.task)}</h1>
  ${o.detail ? `<p style="font-size:16px;line-height:1.55;color:#444;margin:0 0 20px">${esc(o.detail)}</p>` : ''}
  <p style="margin:0 0 8px">
    <a href="${esc(o.url)}" style="display:inline-block;background:#1f5d8c;color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:14px;letter-spacing:.08em;text-transform:uppercase">Start ${esc(o.month)}’s challenge</a>
  </p>
  ${o.last ? '<p style="font-size:15px;line-height:1.55;color:#444;margin:24px 0 0">This is the last one — after today we delete your address. Obrigado for doing this with us.</p>' : ''}
  <p style="font-size:12px;line-height:1.5;color:#999;margin:36px 0 0">${foot.html}</p>
</div>`
  return deliver({ to: o.to, subject: o.month + '’s challenge: ' + o.task, text, html, headers: unsubscribeHeaders(o.unsubscribe) })
}
