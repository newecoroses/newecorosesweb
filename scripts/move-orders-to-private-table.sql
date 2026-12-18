-- ============================================================================
-- New Eco Roses — move orders out of the public site_settings table and lock it
-- Run in Supabase -> SQL Editor. Run the STEPS ONE AT A TIME, in order.
-- ============================================================================

-- ── STEP 1 (safe, run now) ─────────────────────────────────────────────────
-- Private table for orders. RLS is ON and there are NO policies, so the public
-- (anon) key cannot read or write it. Only the server key (service role) can.
create table if not exists public.ner_orders (
    order_number text primary key,
    data         jsonb not null,
    updated_at   timestamptz not null default now()
);
alter table public.ner_orders enable row level security;

-- Copy existing orders across (the old rows stay where they are for now).
insert into public.ner_orders (order_number, data, updated_at)
select substring(key from 7), value::jsonb, coalesce(updated_at, now())
from public.site_settings
where key like 'order:%'
on conflict (order_number) do nothing;

-- Check: both numbers should match.
select (select count(*) from public.site_settings where key like 'order:%') as old_rows,
       (select count(*) from public.ner_orders)                             as new_rows;

-- ── STEP 2 (run AFTER the new code is deployed and orders still load) ─────
-- Lock site_settings: public can only READ safe keys, and nobody but a signed-in
-- admin (or the server key) can write.
do $$
declare p record;
begin
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'site_settings' loop
        execute format('drop policy %I on public.site_settings', p.policyname);
    end loop;
end $$;

alter table public.site_settings enable row level security;

create policy "public read safe settings" on public.site_settings
    for select using (
        key not like 'order:%'
        and key not in ('staff_accounts', 'staff_activity_logs')
    );

create policy "admin write settings" on public.site_settings
    for all to authenticated using (true) with check (true);

-- ── STEP 3 (optional, after you have checked orders for a day) ────────────
-- Remove the old public copies of orders.
-- delete from public.site_settings where key like 'order:%';
