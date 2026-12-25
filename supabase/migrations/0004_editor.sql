-- Order and undo delete.
alter table public.projects
  add column position int not null default 0, add column deleted_at timestamptz;
alter table public.certificates
  add column position int not null default 0, add column deleted_at timestamptz;
alter policy "public read" on public.projects
  using (published and deleted_at is null);
alter policy "public read" on public.certificates
  using (published and deleted_at is null);

-- Unpublished changes to a live row. Kept apart so visitors can never read them.
create table public.drafts (
  table_name text not null check (table_name in ('projects', 'certificates')),
  row_id uuid not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (table_name, row_id)
);
-- Earlier versions of each row, written by the trigger below.
create table public.revisions (
  id bigint generated always as identity primary key,
  table_name text not null,
  row_id uuid not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);
create index on public.revisions (table_name, row_id, id desc);
alter table public.drafts enable row level security;
alter table public.revisions enable row level security;
revoke all on public.drafts, public.revisions from anon, authenticated;
grant select, insert, update, delete on public.drafts to authenticated;
grant select, insert, delete on public.revisions to authenticated;
create policy "admin all" on public.drafts for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin all" on public.revisions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create function public.keep_history() returns trigger
  language plpgsql security invoker set search_path = '' as
$$
declare
  -- Changing only these does not make a new version.
  skip constant text[] := array['position', 'published', 'deleted_at'];
begin
  if tg_op = 'DELETE' then
    delete from public.drafts where table_name = tg_table_name and row_id = old.id;
    delete from public.revisions where table_name = tg_table_name and row_id = old.id;
    return old;
  end if;
  if to_jsonb(old) - skip is distinct from to_jsonb(new) - skip then
    insert into public.revisions (table_name, row_id, snapshot)
    values (tg_table_name, old.id, to_jsonb(old));
  end if;
  return new;
end $$;
create trigger history before update or delete on public.projects
  for each row execute function public.keep_history();
create trigger history before update or delete on public.certificates
  for each row execute function public.keep_history();

-- Pictures and PDFs: anyone with the address can view, only the admin can change.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 4194304,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf'])
on conflict (id) do nothing;
create policy "admin media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
