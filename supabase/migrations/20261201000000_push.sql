-- Push-notification subscriptions for streak reminders.
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  tz text not null default 'UTC' check (char_length(tz) <= 64),
  remind_hour smallint not null default 20 check (remind_hour between 0 and 23),
  last_slot text,
  created_at timestamptz not null default now()
);

create index if not exists push_subs_user_idx on public.push_subs (user_id);

alter table public.push_subs enable row level security;

create policy "read own subs" on public.push_subs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own subs" on public.push_subs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own subs" on public.push_subs
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own subs" on public.push_subs
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.push_subs to authenticated;
revoke all on table public.push_subs from anon;

-- Hourly cron calls the app's reminder endpoint (job itself is created outside migrations
-- because it carries a secret).
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;
