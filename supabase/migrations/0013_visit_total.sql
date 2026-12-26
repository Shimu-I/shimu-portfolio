-- For the README's other badge: how many visits there were. A browser gets a
-- new number every day, so one person counts once a day.
create function public.visit_total() returns bigint
language sql stable security definer set search_path = ''
as $$ select count(distinct visitor) from public.events where kind = 'view' $$;
revoke all on function public.visit_total() from public;
grant execute on function public.visit_total() to anon, authenticated;
