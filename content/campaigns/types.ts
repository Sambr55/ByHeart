/**
 * A SHAREABLE CAMPAIGN, AS DATA (2026-12-18).
 *
 * The Christmas cracker is the first of these, and the brief names the next ones already:
 * January's count to 100, February's verb, March's question, April's coffee, December's
 * year in Portuguese. Each is the same shape — something a friend sends, a small reveal
 * that teaches one thing, an invitation, a challenge to sign up to, somebody to do it
 * with, and an optional gift — so the shape lives here and each month is a file of copy.
 *
 * Nothing in this file is personal. Who sent a card and who it was for lives in the
 * database against an opaque id (lib/campaigns.ts) and never in a URL.
 */

/** One thing to say, with how to hear it. `slug` is the recording at /audio/pt-PT/<slug>.mp3 when there is one. */
export interface Phrase {
  pt: string
  en: string
  slug: string
}

export interface Greeting extends Phrase {
  key: string
  /** A line about the phrase itself: what it literally says, or when people say it. */
  note: string
}

/** The little surprise inside the reveal: one more word, and a fact worth knowing. */
export interface Surprise extends Phrase {
  fact: string
}

export interface Template {
  id: string
  /** Who it is for, as the sender picks it. */
  audience: string
  /** The one line that goes big on the image. */
  headline: string
  /** The whole message, line by line, as it is sent. */
  lines: string[]
  /** End with the greeting the sender chose (the copy that already ends with one). */
  signOff?: boolean
  /**
   * A card that's an invitation, not a surprise (the group-chat message): its own words for the
   * link preview's title and description, and beside the card in the preview picture.
   */
  invite?: { title: string; description: string; head: string; sub: string }
  /** The greeting that goes with it, for a finished card whose picture already says one. */
  greeting?: string
  /** A heart after the sign-off. */
  heart?: boolean
  /**
   * No longer offered (Sam, 2026-12-19: "remove the old style cards we made and just use the
   * ones I made"). Kept so a card already sent with it still draws the same picture.
   */
  retired?: boolean
  /** In the first set of six (spec §10). The rest are offered further down. */
  core: boolean
  /**
   * What the picture shows, for anybody who cannot see it (alt text). Describes the picture,
   * never labels its mood — Sam, 2026-12-18: "let the picture do the talking … it's about
   * the user's interpretation, not what we label it".
   */
  picture: string
  /** How the card is drawn (lib/cracker-image.tsx). */
  look: CardLook
  /**
   * A tender card — missing someone, or someone lost (Sam, 2026-12-18: "people who are
   * missing each other this Christmas, or who have lost someone"). Its message carries no
   * campaign pitch, its picture leads with the line rather than the greeting, and the
   * person who receives it gets no bang, no confetti and no prices.
   */
  quiet?: boolean
  /**
   * The line the message ends on, before the link, when the campaign's own ("I'm number 12.
   * The more of us, the less we all pay") would spoil it — a love note, a tender card.
   */
  close?: string
}

/**
 * THE CARD'S LOOK (Sam, 2026-12-18: "10 variants … funny, sexy, cheeky … the Christmas card
 * you want to send in an age when Christmas cards don't get sent anymore"). Each template is
 * a card with its own art, not just its own words.
 *
 *   photo    a golden-hour photograph under a gradient, with art over it
 *   flat     a colour field, a pattern or illustration, big type
 *   letter   a handwritten letter on lined paper (Dear Santa)
 *   receipt  a till receipt (My Portuguese, itemised)
 *   finished a finished card Sam made, words and all (2026-12-19: "here are a set of images
 *            to use, all made by me"). The picture IS the card: it is shown whole, never cut,
 *            and nothing is written over it. `photo` is the card, `wash` a blurred copy laid
 *            behind it wherever the shape is wider than the card.
 */
export interface CardLook {
  kind: 'photo' | 'flat' | 'letter' | 'receipt' | 'finished'
  /** Under public/, for photo cards. */
  photo?: string
  /** For finished cards: the blurred backdrop, under public/. */
  wash?: string
  /**
   * A finished card that moves (2026-12-19): an mp4 under public/, with sound. `photo` is
   * still its poster frame — link previews, thumbnails and the post/story pictures are stills.
   */
  video?: string
  /** The link preview shows the card itself, not the blurred tap-to-reveal teaser. */
  open?: boolean
  /** The ground, and for photo cards the gradient's dark end. */
  bg: string
  /** The headline's colour. */
  ink: string
  /** The greeting's colour. */
  greet: string
  /** DUB CLUB, the footer and the art's highlights. */
  accent: string
  art: 'cracker' | 'hearts' | 'kiss' | 'shoes' | 'dnd' | 'airmail' | 'table' | 'bubbles' | 'menu' | 'tiles' | 'tram' | 'fish' | 'none'
  /** The headline in handwriting (Caveat) rather than Archivo. */
  script?: boolean
  /** For a receipt: the lines it itemises. */
  items?: [string, string][]
  /** The line leads, large and handwritten, and the greeting steps back (quiet cards do this too). */
  lineFirst?: boolean
  /** For the shoes card: which two pairs were kicked off. The pictures tell the couple. */
  pair?: 'brogue-heel' | 'brogue-brogue' | 'heel-heel'
}

export interface Campaign {
  id: string
  /** Shown as the eyebrow everywhere the campaign appears. */
  name: string
  /** The public id of the card anybody can be sent, with no sender and nobody's name. */
  genericId: string
  theme: {
    /** Full-bleed photograph behind the reveal. Golden hour. */
    backdrop: string
    /** Paper colour of the cracker and the cards. */
    paper: string
    /** The cracker's wrapping. */
    wrap: string
    /** Its ribbons and the gold on the cards. */
    gold: string
    /** Dark ink for text on paper. */
    ink: string
  }
  reveal: {
    /** One plain line on the first screen: what DUB is (review, 2026-12-19). */
    about: string
    intro: string
    /** When the card has a sender's name: {from} is replaced. */
    introFrom: string
    cta: string
    sayItAloud: string
    /** For a quiet card (missing someone, someone lost): no bang, gentler words. */
    quietIntro: string
    quietIntroFrom: string
    quietCta: string
  }
  greetings: Greeting[]
  surprises: Surprise[]
  invitation: {
    eyebrow: string
    head: string
    body: string
    primary: string
    secondary: string
  }
  challenge: {
    id: string
    head: string
    body: string
    /** The Portuguese the button teaches while you press it. */
    lesson: Phrase
    cta: string
    /** Under the button: what counting in does and doesn't commit you to. */
    ctaNote: string
    /** ISO date the reminder goes out. */
    remindOn: string
    done: string
    /**
     * THE 2027 CHALLENGE, ALL TWELVE (Sam, 2026-12-19: "we are not clear what the 2027
     * challenge is … that should be a carousel that lists out the 12 months"). The same list
     * the website's Christmas page shows.
     */
    year: { m: string; short: string; task: string; detail?: string }[]
    /** How to be nudged on the 1st of each month: email, calendar or phone (all opt-in). */
    reminders: {
      head: string
      body: string
      email: { label: string; button: string; consent: string; saved: string }
      calendar: { label: string; done: string }
      push: { label: string; done: string; blocked: string }
    }
    /** Start using DUB now — free until February (Sam, 2026-12-19). */
    start: { head: string; body: string; cta: string }
  }
  buddy: {
    head: string
    body: string
    /** The template a buddy invitation goes out with. */
    template: string
  }
  /**
   * THE MOVEMENT (Sam, 2026-12-18: "it currently feels like one by one rather than starting
   * a movement"). The crowd so far, the DUB Dividend — the price falling for everyone as more
   * of us join — and the ask that follows joining: bring your people.
   */
  movement: {
    /** "{n} of us are in" — {n} is the live count of people who said count me in. */
    crowd: string
    crowdOne: string
    dividend: {
      eyebrow: string
      head: string
      body: string
      /** The price before anybody is in, in euros a month. */
      start: number
      /** People in → monthly price per person, in euros. Fewest people first. */
      steps: { members: number; price: number }[]
      /** Under the ladder: what the steps are and are not. */
      small: string
    }
    /** After "count me in": your number, then straight to bringing people. */
    joined: { head: string; body: string }
    bring: {
      head: string
      body: string
      next: string
      /** Its second line: why bringing people matters (the price falls for everyone). */
      nextSub: string
      /**
       * TWO WAYS TO BRING PEOPLE (Sam, 2026-12-19: "a recipient needs to be able to send an
       * individual message OR a generic one to a WhatsApp group"). One person gets a card made
       * for them in the maker; a group gets one message that says what the challenge is.
       */
      one: { head: string; body: string; cta: string }
      group: { head: string; body: string; message: string; preview: string; count: string }
    }
    /** Appended to every invitation sent after joining. {n} = their number. */
    shareLine: string
    /**
     * THE ONE JOURNEY (Sam, 2026-12-18: the greeting and the 2027 challenge "are the same
     * thing — one leads to another"). Sending a greeting is December's victory and how you
     * start the challenge; the maker says so before you wrap, and after you send.
     */
    maker: {
      head: string
      body: string
      wrap: string
      ready: string
      readyIn: string
      victory: string
      victoryBody: string
      next: string
    }
    /** For somebody who has just opened one: send one back to start yours. */
    /** cta is the big line on the button; ctaSub sits on its own line beneath it. */
    reply: { cta: string; ctaSub: string; justJoin: string; ctaFresh: string }
  }
  gift: {
    /** Off until there is a way to pay for it and a way to redeem it (spec §10: build second). */
    enabled: boolean
    head: string
    body: string
    priceEur: number
    seats: number
  }
  templates: Template[]
}
