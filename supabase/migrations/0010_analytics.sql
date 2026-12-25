-- Visits and clicks. No names, no computer addresses: "visitor" is a random
-- number the browser makes afresh every day, only to tell visits apart.
create table public.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  kind text not null check (kind in ('view', 'project', 'certificate', 'cv', 'click', 'scroll')),
  path text not null default '',
  label text not null default '',
  referrer text not null default '',
  country text not null default '',
  device text not null default '',
  visitor text not null
);
create index events_at on public.events (at);
create index events_visitor on public.events (visitor, at);
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select, delete on public.events to authenticated;
create policy "admin all" on public.events for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- The only way in. The limits keep a script from filling the table.
create function public.record_event(
  p_kind text, p_path text, p_label text, p_referrer text,
  p_country text, p_device text, p_visitor text
) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if p_kind is null or p_kind not in ('view', 'project', 'certificate', 'cv', 'click', 'scroll')
    or coalesce(char_length(p_visitor), 0) not between 8 and 40
    or (select count(*) from public.events
          where visitor = p_visitor and at > now() - interval '1 hour') >= 400
    or (select count(*) from public.events
          where at > now() - interval '1 hour') >= 5000
  then
    return false;
  end if;
  insert into public.events
    (kind, path, label, referrer, country, device, visitor)
  values (
    p_kind, left(coalesce(p_path, ''), 200), left(coalesce(p_label, ''), 150),
    left(coalesce(p_referrer, ''), 100), left(coalesce(p_country, ''), 2),
    left(coalesce(p_device, ''), 10), p_visitor
  );
  return true;
end $$;
revoke all on function public.record_event(text, text, text, text, text, text, text) from public;
grant execute on function public.record_event(text, text, text, text, text, text, text)
  to anon, authenticated;

-- The numbers for the last p_days days, by Dhaka's calendar: by hour for one
-- day, else by day. Runs as the caller, so only the admin gets any.
create function public.analytics(p_days int) returns jsonb
language sql stable security invoker set search_path = ''
as $$
  with span as (
    select
      date_trunc('day', now() at time zone 'Asia/Dhaka')
        - make_interval(days => least(greatest(p_days, 1), 366) - 1) as first,
      case when p_days <= 1 then 'hour' else 'day' end as unit
  ),
  e as (
    select v.*, date_trunc(span.unit, v.at at time zone 'Asia/Dhaka') as slot
    from public.events v, span
    where v.at >= span.first at time zone 'Asia/Dhaka'
  ),
  slots as (
    select s from span, generate_series(
      span.first,
      date_trunc(span.unit, now() at time zone 'Asia/Dhaka'),
      ('1 ' || span.unit)::interval
    ) as s
  ),
  -- the ten commonest of each thing
  tops as (
    select what, name, n from (
      select what, name, count(*) as n,
        row_number() over (partition by what order by count(*) desc, name) as place
      from e cross join lateral (values
        ('pages', case when e.kind = 'view' then e.path end),
        ('projects', case when e.kind = 'project' then e.label end),
        ('certificates', case when e.kind = 'certificate' then e.label end),
        ('referrers', case when e.kind = 'view' then nullif(e.referrer, '') end),
        ('countries', case when e.kind = 'view' then e.country end),
        ('devices', case when e.kind = 'view' then e.device end),
        ('clicks', case when e.kind = 'click' then nullif(e.label, '') end),
        -- how far down: 25, 50, 75 or 100 percent of a page
        ('scroll', case when e.kind = 'scroll' then e.label end),
        ('ends', case when e.kind = 'scroll' and e.label = '100' then e.path end)
      ) as t(what, name)
      where name is not null
      group by what, name
    ) ranked
    where place <= 10
  )
  select jsonb_build_object(
    'visitors', (select count(distinct visitor) from e),
    'views', (select count(*) from e where kind = 'view'),
    'projects', (select count(*) from e where kind = 'project'),
    'certificates', (select count(*) from e where kind = 'certificate'),
    'cv', (select count(*) from e where kind = 'cv'),
    'series', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'at', to_char(s, 'YYYY-MM-DD"T"HH24:00'),
        'views', (select count(*) from e where slot = s and kind = 'view'),
        'visitors', (select count(distinct visitor) from e where slot = s)
      ) order by s), '[]') from slots
    ),
    'top', (
      select coalesce(
        jsonb_agg(jsonb_build_object('what', what, 'name', name, 'n', n)
          order by n desc, name), '[]') from tops
    )
  )
$$;
revoke all on function public.analytics(int) from public, anon;
grant execute on function public.analytics(int) to authenticated;
