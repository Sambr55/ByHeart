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
    about: 'DUB — learn the Portuguese they actually speak in Portugal.',
    intro: 'Someone’s sent you a little Portuguese Christmas magic.',
    introFrom: '{from} has sent you a little Portuguese Christmas magic.',
    cta: 'Pull the cracker!',
    sayItAloud: 'Listen, then say it out loud.',
    quietIntro: 'Someone’s thinking of you this Christmas.',
    quietIntroFrom: '{from} is thinking of you this Christmas.',
    quietCta: 'Open it',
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
      fact: 'In Portugal you’ll hear uma prenda for a Christmas present; in Brazil it’s almost always um presente.',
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
    body: 'We’ve been putting it off for long enough. Let’s finally learn Portuguese — together, from 1 January.',
    primary: 'Send one back — start your 2027 challenge',
    secondary: 'Send someone a cracker',
  },
  challenge: {
    id: 'count-to-100-jan-2027',
    head: 'Surely we can all learn to count to 100 in January?',
    body: 'One month, one hundred numbers. From um to cem.',
    lesson: { pt: 'Conta comigo!', en: 'Count me in! — literally, “count with me”', slug: 'conta-comigo' },
    cta: 'Count me in!',
    ctaNote: 'Don’t worry — you’re not committing to anything. No sign-up, no payment. It just adds you to the count (and the price comes down).',
    remindOn: '2027-01-01',
    done: 'See you on the first. Até janeiro!',
    year: [
      { m: 'January', short: 'Jan', task: 'Count from 1 to 100.', detail: 'One month, one hundred numbers. From um to cem — prices, bus numbers, the time, your door.' },
      { m: 'February', short: 'Feb', task: 'Master ten foundation verbs.' },
      { m: 'March', short: 'Mar', task: 'Ask twenty everyday questions.' },
      { m: 'April', short: 'Apr', task: 'Order with confidence.' },
      { m: 'May', short: 'May', task: 'Learn fifty everyday expressions.' },
      { m: 'June', short: 'Jun', task: 'Talk about yourself.' },
      { m: 'July', short: 'Jul', task: 'Talk about yesterday.' },
      { m: 'August', short: 'Aug', task: 'Talk about tomorrow.' },
      { m: 'September', short: 'Sep', task: 'Cheats, hacks and bluffs.' },
      { m: 'October', short: 'Oct', task: 'Tell a story.' },
      { m: 'November', short: 'Nov', task: 'Hold a ten-minute conversation.' },
      { m: 'December', short: 'Dec', task: 'Celebrate how far we’ve come.' },
    ],
    reminders: {
      head: 'A nudge on the 1st of each month?',
      body: 'Each month’s challenge, the day it starts. Pick any — or none.',
      email: {
        label: 'By email',
        button: 'Email me each month',
        consent:
          'One email on the 1st of each month of 2027 with that month’s challenge — nothing else, and it isn’t a DUB account. Unsubscribe in any email; we delete your address when you do, or after the last one in December 2027. For people 13 and over.',
        saved: 'Done — your first one comes on 1 January.',
      },
      calendar: { label: 'Add all 12 dates to my calendar', done: 'Calendar file downloaded — open it to add the dates.' },
      push: { label: 'Phone notifications', done: 'Notifications on — one on the 1st of each month.', blocked: 'Notifications are blocked for this site in your settings.' },
    },
    start: {
      head: 'Can’t wait until January?',
      body: 'Start using DUB now — it’s free until February. No card.',
      cta: 'Start learning now',
    },
  },
  buddy: {
    head: 'Who’s doing it with you?',
    body: 'A partner, a friend, the family group. Send them a cracker of their own — we never see who you send it to.',
    /* The group-chat message's card (Sam, 2026-12-19: "include this image"): shown, not hidden. */
    template: 'group',
  },
  movement: {
    crowd: '{n} of us are in',
    crowdOne: 'Be the first one in',
    dividend: {
      eyebrow: 'The DUB Dividend',
      head: 'The more of us, the less we each pay.',
      /*
        SAM, 2026-12-19: starts at €8.99 (the list price) and only comes down; the price is
        whatever we reach by 31 January, and once set it never goes up. "It will cost what it
        costs when the campaign is ended."
      */
      body: 'DUB is free for everyone until 1 February. Then membership opens at the price we reach together — set by how many of us are in by 31 January, and locked for good.',
      start: 8.99,
      steps: [
        { members: 100, price: 7.99 },
        { members: 500, price: 6.99 },
        { members: 1000, price: 5.99 },
        { members: 2500, price: 4.99 },
        { members: 5000, price: 3.99 },
        { members: 10000, price: 2.99 },
        { members: 25000, price: 1.99 },
      ],
      small: 'A month, per person. Your price never goes up. Nobody earns commission for bringing anyone — the only reward is cheaper Portuguese for all of us. The first two levels stay free for good.',
    },
    joined: {
      head: 'You’re in.',
      body: 'And every person you bring makes it cheaper for all of us.',
    },
    bring: {
      head: 'Bring your people.',
      body: 'The more of us, the cheaper it gets for everyone. Send someone special their own card — or get a whole group chat in with one message.',
      one: {
        head: '💌 To one person',
        body: 'Pick a card, add their name and a note — just for them.',
        cta: 'Make them a card',
      },
      group: {
        head: '👥 To a group chat',
        body: 'The family group, the neighbours, the expat chat that’s been saying “we should learn Portuguese” for three years.',
        preview: 'What your group will see:',
        /*
          A CALL TO ARMS (Sam, 2026-12-19: "a strong call to action to get enough users to reduce
          the price and get a movement going"). {start}, {p100}, {p1000}, {floor} come from the
          Dividend so the prices never drift; {count} is the live line, left out until it loads.
        */
        message:
          '🎄 Right, who’s in?\nLet’s finally learn Portuguese in 2027 — together. 🇵🇹\n\nHere’s the deal: the more of us who join, the cheaper DUB gets — for everyone, for good.\n💶 {start} a month today\n👥 100 of us → {p100}\n🔥 1,000 of us → {p1000}\n🚀 All the way down to {floor}\nWhatever we reach by 31 January is locked in.\n\nSo I need you in 👇 Pull this cracker — free, no sign-up, 10 seconds — then forward it to your groups.{count}',
        count: '\n\nWe’re {n} so far. Let’s hit {target} by New Year! 🎆',
      },
      next: 'Now bring your people 🙌',
      nextSub: '💸 More of us = cheaper for everyone',
    },
    shareLine: 'I’m number {n}. The more of us, the less we all pay — join me:',
    maker: {
      head: 'Send a Christmas greeting. Start your 2027 challenge.',
      body: 'Sending one is the warm-up for the 2027 challenge — twelve little victories, from 1 January. They pull it, hear the Portuguese, and get asked to join you. Free, and no app needed.',
      wrap: 'Wrap it — and start my 2027 challenge',
      ready: 'Ready to send 🎄',
      readyIn: 'Send it and you’re number {n} in the 2027 challenge.',
      victory: 'Warm-up: done ✓',
      victoryBody: 'You’ve started the 2027 challenge. Every person who follows you in brings the price down for all of us.',
      next: 'Next: 1 January — all of us count to 100, together. Then a new challenge every month:',
    },
    reply: {
      cta: 'Send one back 🎁',
      ctaFresh: 'Send one of your own 🎁',
      ctaSub: '✨ …and start your 2027 challenge',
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
  /*
    THE TEN CARDS (Sam, 2026-12-18): the Christmas card you'd actually want to send, now
    that nobody sends them. Ids kept from the first set (other-half, friends, groups, …) so a
    card already sent still draws; two new (bacalhau, receipt). Every one is a template —
    its own line on the picture and its own words in the message — and a look.
  */
  templates: [
    /*
      SAM'S OWN (2026-12-19: "here are a set of images to use, all made by me"). Finished
      cards, words and all — the picture is shown whole and nothing is drawn over it. They
      lead the picker. The message that goes with each says the card's line again in plain
      text, because a preview can be skipped and a message cannot.
    */
    ...(
      [
        ['boas-festas', 'Lisbon’s giant Christmas tree lit up in Praça do Comércio, a Portuguese flag flying across it.', 'Boas Festas! This time next year I will falar a língua.', ['Boas Festas! 🎄', 'This time next year I will falar a língua.'], false],
        ['this-year', 'A pin-up in a red Santa dress swinging from a Portuguese-flag bauble.', 'This year we are learning Portuguese, baby.', ['This year we are learning Portuguese, baby.'], true],
        ['meu-amor', 'A woman in a white dress kissing Father Christmas by the tree.', 'Feliz Natal, meu amor.', ['Feliz Natal, meu amor. ❤️', 'Next year we’re gonna learn some frickin’ Portuguese.'], true],
        ['queres-mais-bolo', 'A grandad in a Santa hat pretending to be asleep in his armchair when asked to do the washing-up, then waking up the moment more cake is offered.', 'Queres lavar a loiça? Queres mais bolo?', ['Queres lavar a loiça? 😴', 'Queres mais bolo? 👀'], false],
        ['unwrap', 'A woman wrapped like a present in a giant red and green satin bow, lying on a bed.', 'Desembrulha-me primeiro.', ['Desembrulha-me primeiro — unwrap me first.', 'Then we’ll learn some Portuguese.'], true],
        ['mistletoe', 'A 1950s couple in a doorway, she holds mistletoe above him and looks up for a kiss.', 'Beija-me debaixo do visco.', ['Beija-me debaixo do visco — kiss me under the mistletoe.', 'And next year I promise to learn Portuguese.'], true],
        ['santa-bebe', 'A pin-up in stockings perched on a giant green bauble, Santa hat in hand.', 'Santa Bebé, desce pela minha chaminé esta noite.', ['Santa Bebé, desce pela minha chaminé esta noite.', '(Look it up. Better still — learn it with me.)'], true],
        ['six-pack', 'A man lifting a Christmas jumper to show his stomach, jeans low.', 'You look like this. I’ll learn the Portuguese.', ['You look like this.', 'I’ll learn the Portuguese.'], true],
        ['small-packages', 'A muscular man in a red vest and Christmas briefs, holding up a phone with DUB on it.', 'The best things come in small packages.', ['The best things come in small packages. 😉', 'Let’s speak their language.'], true],
        ['his-language', 'A shirtless man in a red-and-green Portuguese-colours jacket on a snowy street.', 'Let’s speak his language.', ['Let’s speak his language. 🇵🇹', 'Feliz Natal!'], true],
        ['praia', 'Tanned legs on white sand, a glass of red wine balanced on one foot, turquoise sea behind.', 'Leva-me à praia.', ['Leva-me à praia — take me to the beach.', 'Let’s speak their language in 2027.'], true],
        ['learnin', 'A pin-up in a Santa dress raising a glass of red wine.', 'I’m learnin’ Portuguese. Oh yes, I think so!', ['I’m learnin’ Portuguese, I’m learnin’ Portuguese.', 'Oh yes, I think so! 🍷'], false],
        ['tinsel', 'A retro Mrs Claus pointing straight at you, a nutcracker in her other hand.', 'Oi, tinsel tits.', ['Oi, tinsel tits.', 'This year we are going to learn some frickin’ Portuguese!'], false],
      ] as const
    ).map(([id, picture, headline, lines, love]) => ({
      id,
      picture,
      audience: love ? 'You two' : 'Everyone',
      headline,
      lines: [...lines],
      ...(love ? { close: 'Learn it with me in 2027 — pull your cracker:' } : {}),
      core: true,
      greeting: id === 'boas-festas' ? 'boas-festas' : 'feliz-natal',
      /* A card that moves (Sam, 2026-12-19): the photo is its poster frame, for previews and stills. */
      look: { kind: 'finished' as const, photo: '/cards/' + id + '.jpg', wash: '/cards/' + id + '-wash.jpg', ...(id === 'queres-mais-bolo' ? { video: '/cards/queres-mais-bolo.mp4' } : {}), bg: '#1a1210', ink: '#ffffff', greet: '#ffffff', accent: '#d9a441', art: 'none' as const },
    })),
    /*
      THE GROUP-CHAT CARD (Sam, 2026-12-19: "update the WhatsApp group message to include this
      image"). Sam's "I'm learnin' Portuguese" pin-up, shown in the link preview rather than
      blurred: a group message is an invitation, not a surprise. Not in the picker.
    */
    {
      id: 'group',
      retired: true,
      picture: 'A pin-up in a Santa dress raising a glass of red: “I’m learnin’ Portuguese. Oh yes, I think so!”',
      audience: 'Group chats',
      headline: 'I’m learnin’ Portuguese. Oh yes, I think so!',
      lines: ['I’m learnin’ Portuguese. Oh yes, I think so! 🍷'],
      core: false,
      greeting: 'feliz-natal',
      invite: {
        title: 'I’m learnin’ Portuguese in 2027 — who’s in? 🇵🇹',
        description: 'The more of us, the cheaper it gets. Pull the cracker to join — free, no sign-up.',
        head: 'Who’s in for 2027?',
        sub: 'The more of us, the cheaper it gets. Pull the cracker to join.',
      },
      look: { kind: 'finished', photo: '/cards/learnin.jpg', wash: '/cards/learnin-wash.jpg', open: true, bg: '#1a1210', ink: '#ffffff', greet: '#ffffff', accent: '#d9a441', art: 'none' },
    },
    {
      id: 'everyone',
      retired: true,
      picture: 'A Christmas cracker over a sunlit Lisbon street, Feliz Natal in big letters.',
      audience: 'Everyone',
      headline: 'Less pointing. More talking. More living.',
      lines: ['Less pointing. More talking. More living.', 'Let’s make 2027 the year we learn Portuguese.'],
      core: true,
      look: { kind: 'photo', photo: '/hero/lisbon.jpg', bg: '#2a1a12', ink: '#ffffff', greet: '#fbf4e6', accent: '#d9a441', art: 'cracker' },
    },
    {
      id: 'other-half',
      retired: true,
      picture: 'A red lipstick kiss on a dark card under a sprig of mistletoe, “Fala comigo…” written in lipstick.',
      audience: 'Your other half',
      headline: 'Fala comigo…',
      lines: ['Fala comigo — talk to me.', 'This time next year, I’m whispering sweet nothings in Portuguese.', 'Starting with you.'],
      close: 'Learn it with me in 2027 — pull your cracker:',
      signOff: true,
      heart: true,
      core: true,
      look: { kind: 'flat', bg: '#1c0b10', ink: '#f7e4da', greet: '#f7e4da', accent: '#e0b04f', art: 'kiss', script: true },
    },
    /*
      LOVE LANGUAGE (Sam, 2026-12-18: "if we learn Portuguese our love language improves").
      "Vem cá" in three pairings — the shoes kicked off at the foot of the bed are the only
      thing that says who; the sender picks theirs. Then a door that wants to be left alone.
    */
    ...(['brogue-heel', 'brogue-brogue', 'heel-heel'] as const).map((pair) => ({
      id: 'vem-ca-' + pair,
      retired: true,
      picture:
        'Two pairs of shoes kicked off at the foot of a bed — ' +
        { 'brogue-heel': 'brogues and heels', 'brogue-brogue': 'two pairs of brogues', 'heel-heel': 'two pairs of heels' }[pair] +
        ' — a Santa hat on the floor, mistletoe above, “Vem cá.”',
      audience: 'You two',
      headline: 'Vem cá.',
      lines: ['Vem cá — come here.', 'Imagine what I’ll be able to say to you next Christmas.'],
      close: 'Learn it with me in 2027 — pull your cracker:',
      signOff: true,
      heart: true,
      core: true,
      look: { kind: 'flat' as const, bg: '#24131f', ink: '#ffe3cf', greet: '#ffe3cf', accent: '#e8a85a', art: 'shoes' as const, script: true, lineFirst: true, pair },
    })),
    {
      id: 'nao-incomodar',
      retired: true,
      picture: 'A do-not-disturb sign on a hotel door handle, a Santa hat hung over it, “Não incomodar.”',
      audience: 'You two',
      headline: 'Não incomodar.',
      lines: ['Não incomodar — do not disturb.', 'Our first Portuguese for 2027. There’s more where that came from.'],
      close: 'Learn it with me in 2027 — pull your cracker:',
      signOff: true,
      core: true,
      look: { kind: 'flat', bg: '#7a1420', ink: '#fbecd9', greet: '#fbecd9', accent: '#f0c46a', art: 'dnd', script: true, lineFirst: true },
    },
    {
      id: 'groups',
      retired: true,
      picture: 'Speech bubbles on a bright red poster.',
      audience: 'WhatsApp groups',
      headline: 'Right, you lot. Let’s bloody do it.',
      lines: ['Right, you lot. Let’s bloody do it.', '12 months. 12 challenges. One language.', 'Who’s in?'],
      core: true,
      look: { kind: 'flat', bg: '#c8372d', ink: '#fff4df', greet: '#ffd34d', accent: '#ffd34d', art: 'bubbles' },
    },
    {
      id: 'friends',
      retired: true,
      picture: 'A cartoon finger jabbing at a café menu.',
      audience: 'Friends',
      headline: 'Another year. Another menu pointed at.',
      lines: ['Another year. Another menu pointed at.', 'Shall we finally learn Portuguese in 2027?'],
      signOff: true,
      core: true,
      look: { kind: 'flat', bg: '#f6ecd9', ink: '#1a2430', greet: '#c8372d', accent: '#1f5d8c', art: 'menu' },
    },
    {
      id: 'procrastinators',
      retired: true,
      picture: 'A handwritten letter to Father Christmas on lined paper, with a stamp.',
      audience: 'Procrastinators',
      headline: 'Dear Santa, please bring me some Portuguese.',
      lines: ['Dear Santa, please bring me some Portuguese.', 'Actually, Santa, leave it with me. I’ve got this.'],
      signOff: true,
      core: true,
      look: { kind: 'letter', bg: '#b9895a', ink: '#24324a', greet: '#a8322a', accent: '#a8322a', art: 'none', script: true },
    },
    {
      id: 'lisbon-lovers',
      retired: true,
      picture: 'Blue-and-white azulejo tiles framing the greeting.',
      audience: 'Lisbon lovers',
      headline: 'We fell in love with Lisbon. Now let’s fall in love with its language.',
      lines: ['We fell in love with Lisbon.', 'Now let’s fall in love with its language.'],
      core: true,
      look: { kind: 'flat', bg: '#f7f4ec', ink: '#163d7a', greet: '#163d7a', accent: '#2b62b8', art: 'tiles' },
    },
    {
      id: 'movers',
      retired: true,
      picture: 'A yellow Lisbon tram with tinsel on its roof.',
      audience: 'We’ve moved',
      headline: 'We’ve moved to Portugal. Now let’s move into Portuguese.',
      lines: ['We’ve moved to Portugal.', 'Now let’s move into Portuguese.'],
      core: true,
      look: { kind: 'flat', bg: '#f1b630', ink: '#1a2430', greet: '#1a2430', accent: '#b8231c', art: 'tram' },
    },
    {
      id: 'new-arrivals',
      retired: true,
      picture: 'Neighbours chatting in a doorway on a steep street at golden hour.',
      audience: 'New arrivals',
      headline: 'The best thing about Portugal? The Portuguese.',
      lines: ['The best thing about Portugal? The Portuguese.', 'Let’s get to know them a little better.'],
      core: true,
      look: { kind: 'photo', photo: '/hero/club-welcome.jpg', bg: '#1d140c', ink: '#ffffff', greet: '#fbf4e6', accent: '#d9a441', art: 'none' },
    },
    {
      id: 'bacalhau',
      retired: true,
      picture: 'A cod in a Santa hat on a navy background.',
      audience: 'The foodie',
      headline: 'Bacalhau again? Fine. But I’m ordering it in Portuguese.',
      lines: ['Bacalhau again? Fine.', 'But next Christmas, I’m ordering it in Portuguese.'],
      signOff: true,
      core: true,
      look: { kind: 'flat', bg: '#14284a', ink: '#f6ecd9', greet: '#f6ecd9', accent: '#e8b25a', art: 'fish' },
    },
    /*
      THE TENDER ONES (Sam: "people who are missing each other this Christmas, or who have
      lost someone. Let's dig deep."). quiet: no pitch in the message, no bang on opening.
    */
    {
      id: 'saudades',
      retired: true,
      picture: 'An airmail envelope sealed with a red wax heart, “Tenho saudades tuas.”',
      audience: 'Someone far away',
      headline: 'Tenho saudades tuas.',
      lines: [
        'Tenho saudades tuas — I miss you.',
        'Saudade: the Portuguese have a word for missing someone so much it’s almost a place.',
        'Next Christmas, I want to say it to you properly.',
      ],
      signOff: true,
      heart: true,
      core: true,
      quiet: true,
      close: 'Open it here:',
      look: { kind: 'flat', bg: '#3c5a78', ink: '#fbf4e6', greet: '#fbf4e6', accent: '#f0c46a', art: 'airmail', script: true },
    },
    {
      id: 'lugar-a-mesa',
      retired: true,
      picture: 'A table laid for one more, a single candle lit, an empty chair, “Um lugar à mesa.”',
      audience: 'Someone we’ve lost',
      headline: 'Um lugar à mesa.',
      lines: [
        'Um lugar à mesa — a place at the table.',
        'In parts of Portugal the Consoada table is left laid overnight, for the ones who aren’t with us any more.',
        'Thinking of you this Christmas.',
      ],
      core: true,
      quiet: true,
      close: 'Open it here:',
      look: { kind: 'flat', bg: '#21170f', ink: '#f6e7cf', greet: '#d9b679', accent: '#e8b25a', art: 'table', script: true },
    },
    {
      id: 'receipt',
      retired: true,
      picture: 'A till receipt itemising someone’s Portuguese: obrigado, bica, desculpe — total, three words.',
      audience: 'Be honest',
      headline: 'My Portuguese, itemised.',
      lines: ['My Portuguese, itemised: obrigado, bica, desculpe.', 'Total: three words. Let’s fix that in 2027.'],
      signOff: true,
      core: true,
      look: {
        kind: 'receipt',
        bg: '#2c2c2c',
        ink: '#1a1a1a',
        greet: '#1a1a1a',
        accent: '#c8372d',
        art: 'none',
        items: [
          ['OBRIGADO', '×1,204'],
          ['BICA', '×312'],
          ['DESCULPE', '×88'],
          ['FALA INGLÊS?', '×41'],
        ],
      },
    },
  ],
}

/** Every campaign there is. One today; January's goes here. */
export const CAMPAIGNS: Campaign[] = [CHRISTMAS_CRACKER]

export function campaignById(id: string): Campaign | undefined {
  return CAMPAIGNS.find((c) => c.id === id)
}

export function templateById(c: Campaign, id: string | null | undefined) {
  return c.templates.find((t) => t.id === id) ?? c.templates.find((t) => t.id === 'boas-festas') ?? c.templates[0]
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

/** The cards on offer (Sam, 2026-12-19: "just use the ones I made"); retired ones still draw for cards already sent. */
export function activeTemplates(c: Campaign) {
  return c.templates.filter((t) => !t.retired)
}
