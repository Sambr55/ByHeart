import type { Campaign } from './types'

/**
 * THE DUB CHRISTMAS CRACKER (2026-12-18), the first shareable campaign.
 *
 * Copy is the brief's, word for word where the brief gives it. What it does not give —
 * the notes on each greeting and the surprises — is written to be true and checkable:
 * these are things somebody in Lisbon will actually say or eat this week.
 */
export const CHRISTMAS_CRACKER: Campaign = {
  id: 'christmas-2026',
  name: 'The DUB Christmas Cracker',
  genericId: 'natal',
  theme: {
    backdrop: '/hero/lisbon.jpg',
    paper: '#fbf4e6',
    wrap: '#a8492f',
    gold: '#d9a441',
    ink: '#1a2430',
  },
  reveal: {
    intro: "Someone's sent you a little Portuguese Christmas magic.",
    introFrom: '{from} has sent you a little Portuguese Christmas magic.',
    cta: 'Pull the cracker!',
    sayItAloud: 'Now say it out loud. Go on — nobody’s listening.',
  },
  greetings: [
    {
      key: 'feliz-natal',
      pt: 'Feliz Natal!',
      en: 'Merry Christmas!',
      slug: 'feliz-natal',
      note: 'Natal is Christmas — from the Latin for birth, like “natal” in English.',
    },
    {
      key: 'boas-festas',
      pt: 'Boas Festas!',
      en: 'Happy Holidays!',
      slug: 'boas-festas',
      note: 'Literally “good festivities” — it covers Christmas and New Year in one go.',
    },
  ],
  surprises: [
    {
      pt: 'uma prenda',
      en: 'a present',
      slug: 'uma-prenda',
      fact: 'In Portugal a present is uma prenda. In Brazil it’s um presente — so now you can tell them apart.',
    },
    {
      pt: 'a Consoada',
      en: 'Christmas Eve supper',
      slug: 'a-consoada',
      fact: 'The big meal is on the 24th: bacalhau with boiled potatoes and couves, then presents at midnight.',
    },
    {
      pt: 'o Bolo-Rei',
      en: 'the King Cake',
      slug: 'o-bolo-rei',
      fact: 'A ring of bread-cake crowned with crystallised fruit, on every table from December to the sixth of January.',
    },
    {
      pt: 'o Pai Natal',
      en: 'Father Christmas',
      slug: 'o-pai-natal',
      fact: 'Santa, in Lisbon, is Father Christmas: o Pai Natal.',
    },
    {
      pt: 'as rabanadas',
      en: 'Christmas French toast',
      slug: 'as-rabanadas',
      fact: 'Bread soaked in milk or wine, fried, then rolled in sugar and cinnamon. Christmas isn’t Christmas without them.',
    },
  ],
  invitation: {
    eyebrow: 'This time next year…',
    head: 'Imagine what else we’ll be able to say.',
    body: 'We’ve been putting it off for long enough. Let’s finally learn Portuguese — together, starting today.',
    primary: 'Send one back — start your 2027 challenge',
    secondary: 'Send someone a cracker',
  },
  challenge: {
    id: 'count-to-100-jan-2027',
    head: 'Surely we can all learn to count to 100 in January?',
    body: 'One month, one hundred numbers. From um to cem.',
    lesson: { pt: 'Conta comigo!', en: 'Count me in! — literally, “count with me”', slug: 'conta-comigo' },
    cta: 'Count me in!',
    remindOn: '2027-01-01',
    remindAsk: 'Want a nudge on the first of January?',
    remindConsent:
      'We’ll send one email on 1 January with the first ten numbers, and nothing else. Your address is deleted after it’s sent.',
    done: 'See you on the first. Até janeiro!',
  },
  buddy: {
    head: 'Who’s doing it with you?',
    body: 'A partner, a friend, the family group. Send them a cracker of their own — we never see who you send it to.',
    template: 'groups',
  },
  movement: {
    crowd: '{n} of us are in',
    crowdOne: 'Be the first one in',
    dividend: {
      eyebrow: 'The DUB Dividend',
      head: 'The more of us, the less we each pay.',
      body: 'Membership opens in February, and its price is set by how many of us there are. Every person who joins brings it down — for everyone.',
      steps: [
        { members: 100, price: 10 },
        { members: 500, price: 8 },
        { members: 1000, price: 6 },
        { members: 2500, price: 4 },
        { members: 5000, price: 3 },
        { members: 10000, price: 2 },
        { members: 25000, price: 1 },
      ],
      small: 'A month, per person. Nobody earns commission for bringing anyone — the only reward is cheaper Portuguese for all of us. These are the steps we’re starting with; we’ll publish what DUB costs to run and refine them as we learn.',
    },
    joined: {
      head: 'You’re in.',
      body: 'And every person you bring makes it cheaper for all of us.',
    },
    bring: {
      head: 'Bring your people.',
      body: 'The family group, the neighbours, the expat chat that’s been saying “we should learn Portuguese” for three years. One message does it.',
      groupCta: 'Send it to a group chat',
      oneCta: 'Or send one person their own cracker',
      next: 'Now bring your people →',
    },
    shareLine: 'I’m number {n}. The more of us, the less we all pay — join me:',
    maker: {
      head: 'Send a Christmas greeting. Start your 2027 challenge.',
      body: 'Sending one is December’s little victory — the first of the twelve. They pull it, hear the Portuguese, and get asked to join you. Free, and no app needed.',
      wrap: 'Wrap it — and start my 2027 challenge',
      ready: 'Ready to send 🎄',
      readyIn: 'Send it and you’re number {n} in the 2027 challenge.',
      victory: 'Victory 1: done ✓',
      victoryBody: 'You’ve started the 2027 challenge. Every person who follows you in brings the price down for all of us.',
      next: 'Next: 1 January — all of us count to 100, together.',
      remindAsk: 'Want a nudge on the first of January?',
      remindConsent: 'One email on 1 January with the first ten numbers, and nothing else. Your address is deleted after it’s sent.',
      remindSaved: 'Done — see you on the first. Até janeiro!',
      group: 'Now send one to a group chat',
      again: 'Send another',
    },
    reply: {
      cta: 'Send one back — start your 2027 challenge',
      justJoin: 'Just count me in',
    },
  },
  gift: {
    enabled: false,
    head: 'Fancy giving it away?',
    body: '€10 gives ten people access to January’s learning challenge. Completely optional — everything above is free.',
    priceEur: 10,
    seats: 10,
  },
  templates: [
    {
      id: 'other-half',
      audience: 'Your other half',
      headline: 'This time next year, let’s be speaking Portuguese.',
      lines: ['Darling, we’ve been putting this off for long enough.', 'This time next year, let’s be speaking Portuguese.'],
      signOff: true,
      heart: true,
      core: true,
    },
    {
      id: 'friends',
      audience: 'Friends',
      headline: 'Another year. Another menu pointed at.',
      lines: ['Another year. Another menu pointed at.', 'Shall we finally learn Portuguese in 2027?'],
      signOff: true,
      core: true,
    },
    {
      id: 'groups',
      audience: 'WhatsApp groups',
      headline: 'Right, you lot. Let’s bloody do it.',
      lines: ['Right, you lot. Let’s bloody do it.', '12 months. 12 challenges. One language.', 'Who’s in?'],
      core: true,
    },
    {
      id: 'new-arrivals',
      audience: 'New arrivals',
      headline: 'The best thing about Portugal? The Portuguese.',
      lines: ['The best thing about Portugal? The Portuguese.', 'Let’s get to know them a little better.'],
      core: true,
    },
    {
      id: 'procrastinators',
      audience: 'Procrastinators',
      headline: 'Dear Santa, please bring me some Portuguese.',
      lines: ['Dear Santa, please bring me some Portuguese.', 'Actually, Santa, leave it with me. I’ve got this.'],
      core: true,
    },
    {
      id: 'everyone',
      audience: 'Everyone',
      headline: 'Less pointing. More talking. More living.',
      lines: ['Less pointing. More talking. More living.', 'Let’s make 2027 the year we learn Portuguese.'],
      core: true,
    },
    {
      id: 'lisbon-lovers',
      audience: 'Lisbon lovers',
      headline: 'We fell in love with Lisbon.',
      lines: ['We fell in love with Lisbon.', 'Now let’s fall in love with its language.'],
      core: false,
    },
    {
      id: 'movers',
      audience: 'We’ve moved',
      headline: 'We’ve moved to Portugal.',
      lines: ['We’ve moved to Portugal.', 'Now let’s move into Portuguese.'],
      core: false,
    },
  ],
}

/** Every campaign there is. One today; January's goes here. */
export const CAMPAIGNS: Campaign[] = [CHRISTMAS_CRACKER]

export function campaignById(id: string): Campaign | undefined {
  return CAMPAIGNS.find((c) => c.id === id)
}

export function templateById(c: Campaign, id: string | null | undefined) {
  return c.templates.find((t) => t.id === id) ?? c.templates.find((t) => t.id === 'everyone') ?? c.templates[0]
}

export function greetingByKey(c: Campaign, key: string | null | undefined) {
  return c.greetings.find((g) => g.key === key) ?? c.greetings[0]
}

/** The message as it is sent: the template's lines, closed by the chosen greeting where the copy calls for one. */
export function messageLines(c: Campaign, templateId: string, greetingKey: string): string[] {
  const t = templateById(c, templateId)
  const g = greetingByKey(c, greetingKey)
  return t.signOff ? [...t.lines, g.pt + (t.heart ? ' ❤️' : '')] : t.lines
}
