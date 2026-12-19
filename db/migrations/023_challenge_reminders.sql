-- The 2027 challenge, month by month (2026-12-19, Sam: "monthly challenge emails").
--
-- A pledge's email used to mean one email on 1 January, then deletion. It can now mean one
-- on the 1st of each month of 2027 — but only for people who agreed to that wording, so
-- the rows that already exist keep the promise they were given (monthly = false: January
-- only, then deleted).
alter table campaign_pledges add column if not exists monthly boolean not null default false;
-- The words next to the box when the address was given, and when.
alter table campaign_pledges add column if not exists consent text;
alter table campaign_pledges add column if not exists consented_at timestamptz;
-- The last month emailed, as 'YYYY-MM', so each month goes once.
alter table campaign_pledges add column if not exists last_month text;
-- One tap in any email; the address goes in the same statement.
alter table campaign_pledges add column if not exists unsubscribed_at timestamptz;

create index if not exists campaign_pledges_monthly on campaign_pledges (last_month)
  where email is not null and unsubscribed_at is null;
