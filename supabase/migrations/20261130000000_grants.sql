-- Hosted projects don't grant table privileges to API roles by default.
-- Signed-in users may read/write rows (RLS limits them to their own save); anon gets nothing.
grant select, insert, update, delete on table public.saves to authenticated;
revoke all on table public.saves from anon;
