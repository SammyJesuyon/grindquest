-- GrindQuest cloud saves + public leaderboard
create table if not exists public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Anonymous' check (char_length(display_name) <= 40),
  xp integer not null default 0,
  streak integer not null default 0,
  best_streak integer not null default 0,
  theme text not null default 'shinobi',
  on_leaderboard boolean not null default true,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.saves enable row level security;

create policy "read own save" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own save" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own save" on public.saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own save" on public.saves
  for delete to authenticated using ((select auth.uid()) = user_id);

create index if not exists saves_xp_idx on public.saves (xp desc);

-- Leaderboard exposes only public, non-sensitive columns (never the raw save data).
create or replace function public.leaderboard(lim integer default 50)
returns table (display_name text, xp integer, streak integer, best_streak integer, theme text)
language sql
security definer
set search_path = ''
stable
as $$
  select s.display_name, s.xp, s.streak, s.best_streak, s.theme
  from public.saves s
  where s.on_leaderboard
  order by s.xp desc
  limit least(greatest(lim, 1), 100);
$$;

revoke all on function public.leaderboard(integer) from public;
grant execute on function public.leaderboard(integer) to anon, authenticated;
