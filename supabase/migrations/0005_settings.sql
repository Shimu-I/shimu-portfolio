-- Site-wide content such as the hero. Every row here is public once published;
-- unpublished changes are kept in drafts.
create table public.settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
revoke all on public.settings from anon, authenticated;
grant select on public.settings to anon, authenticated;
grant insert, update, delete on public.settings to authenticated;
create policy "public read" on public.settings for select using (true);
create policy "admin all" on public.settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create trigger history before update or delete on public.settings
  for each row execute function public.keep_history();

alter table public.drafts drop constraint drafts_table_name_check;
alter table public.drafts add constraint drafts_table_name_check
  check (table_name in ('projects', 'certificates', 'settings'));
