-- The reminder cron runs server-side with the secret key (service_role); hosted projects don't grant it by default.
grant select, update, delete on table public.push_subs to service_role;
grant select on table public.saves to service_role;
