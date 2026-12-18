-- Shareable campaigns: the Christmas cracker first (2026-12-18, lib/campaigns.ts).
--
-- A card is what somebody sends. Its id is the only thing in the link: random, opaque, and
-- carrying nothing about who made it or who it is for. Names and the personal message live
-- here and nowhere else.
create table if not exists campaign_cards (
  id              text primary key,
  campaign        text not null,
  greeting        text not null,
  template        text not null,
  sender_name     text,
  recipient_name  text,
  message         text,
  -- Referral: the card this one was sent from, when it was made after opening another.
  ref             text references campaign_cards(id) on delete set null,
  -- 'card' made in the maker, 'buddy' made from the challenge's "who's doing it with you".
  kind            text not null default 'card',
  -- Campaign attribution: where the maker was opened from (?s=…), short and lower-case.
  source          text,
  -- Gift entitlement, when one is attached. Unused until gifts are switched on.
  gift_id         text,
  user_id         uuid references users(id) on delete set null,
  device_id       text,
  created_at      timestamptz not null default now()
);

create index if not exists campaign_cards_ref on campaign_cards (ref);
create index if not exists campaign_cards_campaign on campaign_cards (campaign, created_at);

-- What happened to a card. One row per card, event and visitor (and share channel), so a
-- reload, a second tap or a link-preview robot never counts twice. `card_id` is not a
-- foreign key: the generic card ('natal') has no row and is still worth counting.
create table if not exists campaign_events (
  card_id     text not null,
  campaign    text not null,
  event       text not null,
  detail      text not null default '',
  visitor     text not null,
  source      text,
  created_at  timestamptz not null default now(),
  primary key (card_id, event, detail, visitor)
);

create index if not exists campaign_events_funnel on campaign_events (campaign, event);

-- "Count me in!" One per visitor per challenge. The email is optional, used once on the
-- reminder date, then cleared (app/api/cron/pledge).
create table if not exists campaign_pledges (
  id           bigserial primary key,
  campaign     text not null,
  challenge    text not null,
  card_id      text,
  visitor      text not null,
  email        text,
  remind_on    date,
  reminded_at  timestamptz,
  created_at   timestamptz not null default now(),
  unique (challenge, visitor)
);

create index if not exists campaign_pledges_due on campaign_pledges (remind_on) where email is not null and reminded_at is null;

-- The funnel at a glance: distinct people per step, per campaign.
create or replace view campaign_funnel as
  select campaign, event, count(distinct visitor) as people, count(*) as rows
  from campaign_events
  group by campaign, event;
