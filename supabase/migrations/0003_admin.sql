-- Who may edit the site. Add people from the Supabase dashboard only:
-- there is no policy that lets anyone write to this table through the API.
create table public.admins (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;
create policy "see own row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Runs as the caller, who can only see their own row in admins.
create function public.is_admin() returns boolean
  language sql stable security invoker set search_path = '' as
$$ select exists (
  select 1 from public.admins where user_id = (select auth.uid())
) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Visitors read published rows only. Everything already there stays visible.
alter table public.projects add column published boolean not null default true;
alter table public.certificates add column published boolean not null default true;
alter policy "public read" on public.projects using (published);
alter policy "public read" on public.certificates using (published);

-- Admins read drafts too, and are the only ones who can write.
revoke insert, update, delete, truncate
  on public.projects, public.certificates from anon;
revoke truncate on public.projects, public.certificates from authenticated;
grant insert, update, delete
  on public.projects, public.certificates to authenticated;
create policy "admin all" on public.projects for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin all" on public.certificates for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
