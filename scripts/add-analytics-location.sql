-- Run once in the Supabase SQL editor to switch on "Traffic by location".
-- Safe to run more than once.
alter table public.analytics_events
  add column if not exists city    text,
  add column if not exists region  text,
  add column if not exists country text;

create index if not exists analytics_events_city_idx
  on public.analytics_events (created_at desc)
  where city is not null;
