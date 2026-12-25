-- Messages from the contact form. Visitors can only add one, through
-- send_message; nobody but the admin can read them. No addresses of the
-- sender's computer are kept.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  topic text not null default '',
  body text not null,
  read boolean not null default false
);
create index messages_newest on public.messages (created_at desc);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select, update, delete on public.messages to authenticated;
create policy "admin all" on public.messages for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Answers 'ok', 'invalid' or 'busy'. The limits keep a script from filling
-- the inbox: 3 an hour from one email address, 30 an hour in all.
create function public.send_message(
  p_name text, p_email text, p_topic text, p_body text
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_topic text := btrim(coalesce(p_topic, ''));
  v_body text := btrim(coalesce(p_body, ''));
begin
  if char_length(v_name) not between 1 and 100
    or char_length(v_email) > 150
    or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or char_length(v_topic) > 60
    or char_length(v_body) not between 1 and 2000
  then
    return 'invalid';
  end if;
  -- one at a time, so the limits cannot be slipped past
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('send_message'));
  if (select count(*) from public.messages
        where created_at > now() - interval '1 hour') >= 30
    or (select count(*) from public.messages
        where email = v_email and created_at > now() - interval '1 hour') >= 3
  then
    return 'busy';
  end if;
  insert into public.messages (name, email, topic, body)
    values (v_name, v_email, v_topic, v_body);
  return 'ok';
end $$;
revoke all on function public.send_message(text, text, text, text) from public;
grant execute on function public.send_message(text, text, text, text)
  to anon, authenticated;
