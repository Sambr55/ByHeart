-- WHAT WENT WRONG, WRITTEN DOWN WHERE A DAILY CHECK CAN READ IT (2026-12-02).
--
-- In two days three production failures were found only because Sam tried things by hand:
-- checkout had never worked (a price setting held a label), no notification had ever been
-- delivered (the VAPID keys were not a pair), and a reset brought old progress back. Each
-- was in the Vercel log, which keeps twelve hours and tells nobody. lib/health.ts writes a
-- row here when money or the morning line fails, and app/api/cron/health reads a day of
-- them and emails ALERT_EMAIL. Additive; old rows are pruned by the check itself.
create table if not exists health_marks (
  id      bigserial primary key,
  -- line_run | checkout_error | webhook_error | webhook_signature
  kind    text not null,
  detail  text,
  at      timestamptz not null default now()
);
create index if not exists health_marks_at on health_marks (at desc);
