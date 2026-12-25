-- A record of what the admin does. Entries can be added and read, never
-- changed or removed from the site.
create table public.activity (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  -- the part of the site: projects, certificates, a setting's key,
  -- messages or account
  area text not null,
  what text not null,
  title text not null default '',
  row_id uuid
);
create index activity_newest on public.activity (at desc, id desc);
alter table public.activity enable row level security;
revoke all on public.activity from anon, authenticated;
grant select, insert on public.activity to authenticated;
create policy "admin read" on public.activity for select to authenticated
  using ((select public.is_admin()));
create policy "admin add" on public.activity for insert to authenticated
  with check ((select public.is_admin()));

-- Adds an entry, unless the same one was just added (one Publish can touch a
-- row twice, and reordering touches many rows).
create function public.note(p_area text, p_what text, p_title text, p_row uuid)
returns void language sql security invoker set search_path = ''
as $$
  insert into public.activity (area, what, title, row_id)
  select p_area, p_what, coalesce(p_title, ''), p_row
  where not exists (
    select 1 from public.activity
    where area = p_area and what = p_what
      and row_id is not distinct from p_row
      and at > now() - interval '5 seconds'
  )
$$;
revoke all on function public.note(text, text, text, uuid) from public, anon;
grant execute on function public.note(text, text, text, uuid) to authenticated;

-- projects and certificates
create function public.log_entry() returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare
  skip constant text[] := array['position', 'published', 'deleted_at'];
begin
  if tg_op = 'INSERT' then
    perform public.note(tg_table_name, 'Added', new.title, new.id);
  elsif tg_op = 'DELETE' then
    perform public.note(tg_table_name, 'Deleted for good', old.title, old.id);
  elsif old.deleted_at is null and new.deleted_at is not null then
    perform public.note(tg_table_name, 'Deleted', new.title, new.id);
  elsif old.deleted_at is not null and new.deleted_at is null then
    perform public.note(tg_table_name, 'Restored', new.title, new.id);
  else
    if to_jsonb(old) - skip is distinct from to_jsonb(new) - skip then
      perform public.note(tg_table_name, 'Updated', new.title, new.id);
    end if;
    if old.published is distinct from new.published then
      perform public.note(tg_table_name,
        case when new.published then 'Showed' else 'Hid' end, new.title, new.id);
    end if;
    if old.position is distinct from new.position then
      perform public.note(tg_table_name, 'Reordered', '', null);
    end if;
  end if;
  return null;
end $$;
create trigger activity after insert or update or delete on public.projects
  for each row execute function public.log_entry();
create trigger activity after insert or update or delete on public.certificates
  for each row execute function public.log_entry();

-- the sections kept as settings
create function public.log_setting() returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  -- the text styles are saved along with every section: only real changes count
  if new.key <> 'styles' or old.value is distinct from new.value then
    perform public.note(new.key, 'Published', '', new.id);
  end if;
  return null;
end $$;
create trigger activity after update on public.settings
  for each row execute function public.log_setting();

-- changes saved but not yet published
create function public.log_draft() returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare
  v_key text;
  v_value jsonb;
  v_title text;
begin
  if new.table_name = 'settings' then
    select key, value into v_key, v_value
      from public.settings where id = new.row_id;
    if v_key is not null and (v_key <> 'styles' or v_value is distinct from new.data)
    then
      perform public.note(v_key, 'Saved changes to', '', new.row_id);
    end if;
  else
    if new.table_name = 'projects' then
      select title into v_title from public.projects where id = new.row_id;
    else
      select title into v_title from public.certificates where id = new.row_id;
    end if;
    perform public.note(new.table_name, 'Saved changes to', v_title, new.row_id);
  end if;
  return null;
end $$;
create trigger activity after insert or update on public.drafts
  for each row execute function public.log_draft();

-- messages: visitors' names are left out of the record
create function public.log_message() returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform public.note('messages', 'Deleted a message', '', old.id);
  elsif old.read is distinct from new.read then
    perform public.note('messages',
      case when new.read then 'Read a message' else 'Marked a message unread' end,
      '', new.id);
  end if;
  return null;
end $$;
create trigger activity after update or delete on public.messages
  for each row execute function public.log_message();

-- what is already known from before: additions, publishes and saved changes
insert into public.activity (at, area, what, title, row_id)
select * from (
  select created_at, 'projects', 'Added', title, id from public.projects
  union all
  select created_at, 'certificates', 'Added', title, id from public.certificates
  union all
  select r.created_at,
    coalesce(s.key, r.table_name),
    case when s.key is null then 'Updated' else 'Published' end,
    coalesce(r.snapshot ->> 'title', ''), r.row_id
  from public.revisions r
  left join public.settings s on r.table_name = 'settings' and s.id = r.row_id
  where r.table_name <> 'settings' or (s.key is not null and s.key <> 'styles')
) as past order by 1;
