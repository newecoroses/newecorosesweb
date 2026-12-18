-- New Eco Roses: private customer registry
-- Run once in Supabase → SQL Editor (paste the CONTENTS of this file, not its name).
-- Every sign-in, sign-up, profile update, online order and in-store check-in is saved here.
-- Only the server (service role key) can read or write it. The public/anon key cannot.

create table if not exists public.ner_customers (
    key           text primary key,            -- email (lowercase) or 'p' + last 10 digits of phone
    email         text,
    phone         text,                        -- last 10 digits
    name          text,
    picture       text,
    provider      text,                        -- 'google' | null
    source        text not null default 'account',  -- account | online | reception | in-store
    auth_user_id  uuid,
    data          jsonb not null default '{}'::jsonb, -- birthday, anniversary, gender, address, dates, offersOptIn
    login_count   integer not null default 0,
    last_login_at timestamptz,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

create index if not exists ner_customers_email_idx on public.ner_customers (email);
create index if not exists ner_customers_phone_idx on public.ner_customers (phone);

alter table public.ner_customers enable row level security;
-- No policies on purpose: the browser's public key gets no access at all.
revoke all on public.ner_customers from anon, authenticated;

select count(*) as customers_saved from public.ner_customers;
