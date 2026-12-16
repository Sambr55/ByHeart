-- What's on, as a morning alert (2026-12-16, lib/push-plan.ts eventAlert).
--
-- A new topic, 'events', switched on for every existing subscriber and by default for new
-- ones: Sam's decision that new events in the city are what keeps DUB worth hearing from
-- after the path. Nothing is sent for it until PUSH_EVENTS is 'on' in the environment, and
-- anybody can switch it off in Settings → Notifications.

alter table push_subscriptions alter column topics set default '{week,table,events}';
update push_subscriptions set topics = array_append(topics, 'events') where not ('events' = any(topics));
