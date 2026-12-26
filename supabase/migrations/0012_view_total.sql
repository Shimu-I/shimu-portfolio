-- The one number anyone may see: how often the site's pages were opened, for
-- the badge on the README. The owner's own visits are never recorded.
create function public.view_total() returns bigint
language sql stable security definer set search_path = ''
as $$ select count(*) from public.events where kind = 'view' $$;
revoke all on function public.view_total() from public;
grant execute on function public.view_total() to anon, authenticated;
