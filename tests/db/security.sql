-- Only the admin can change content; visitors see published rows only.
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a'),
  ('00000000-0000-0000-0000-00000000000b');
insert into public.admins values ('00000000-0000-0000-0000-00000000000a');
-- Start empty, without the projects the migrations add.
delete from public.projects;
insert into public.projects (category, title, published) values
  ('software', 'live', true), ('software', 'draft', false);
insert into public.certificates (title, published) values
  ('live', true), ('draft', false);

create function pg_temp.check_that(ok boolean, what text) returns void
  language plpgsql as $$ begin
    if ok is not true then raise exception 'FAILED: %', what; end if;
    raise notice 'ok: %', what;
  end $$;

-- How many rows a statement changed; -1 when the database refused it.
create function pg_temp.try(statement text) returns int
  language plpgsql as $$ declare n int; begin
    execute statement;
    get diagnostics n = row_count;
    return n;
  exception when insufficient_privilege then return -1;
  end $$;

create function pg_temp.cannot_write(who text) returns void
  language plpgsql as $$ declare t text; begin
    foreach t in array array['projects', 'certificates'] loop
      perform pg_temp.check_that(
        (select count(*) from pg_temp.titles(t)) = 1, who || ' sees only published ' || t);
      perform pg_temp.check_that(pg_temp.try(format(
        'insert into public.%I (title) values (''x'')', t)) = -1, who || ' cannot add ' || t);
      perform pg_temp.check_that(pg_temp.try(format(
        'update public.%I set title = ''x''', t)) <= 0, who || ' cannot edit ' || t);
      perform pg_temp.check_that(pg_temp.try(format(
        'delete from public.%I', t)) <= 0, who || ' cannot delete ' || t);
      perform pg_temp.check_that(pg_temp.try(format(
        'truncate public.%I', t)) = -1, who || ' cannot empty ' || t);
    end loop;
    perform pg_temp.check_that(pg_temp.try(
      'insert into public.admins values (''00000000-0000-0000-0000-00000000000b'')') = -1,
      who || ' cannot become an admin');
  end $$;
create function pg_temp.titles(t text) returns setof text
  language plpgsql as $$ begin
    return query execute format('select title from public.%I', t);
  end $$;

set role anon;
select pg_temp.cannot_write('a visitor');

reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.check_that(not public.is_admin(), 'a stranger with an account is not an admin');
select pg_temp.check_that((select count(*) = 0 from public.admins), 'a stranger cannot list admins');
select pg_temp.cannot_write('a stranger with an account');

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check_that(public.is_admin(), 'the admin is an admin');
select pg_temp.check_that((select count(*) = 2 from public.projects), 'the admin sees drafts');
select pg_temp.check_that(pg_temp.try(
  'insert into public.projects (category, title) values (''software'', ''new'')') = 1, 'the admin can add');
select pg_temp.check_that(pg_temp.try(
  'update public.projects set title = ''newer'' where title = ''new''') = 1, 'the admin can edit');
select pg_temp.check_that(pg_temp.try(
  'delete from public.projects where title = ''newer''') = 1, 'the admin can delete');
select pg_temp.check_that(pg_temp.try(
  'insert into public.admins values (''00000000-0000-0000-0000-00000000000b'')') = -1,
  'the admin cannot add admins through the API');

-- Deleted rows, drafts, history and uploads.
reset role;
update public.projects set deleted_at = now() where title = 'live';
set role anon;
select pg_temp.check_that((select count(*) = 0 from public.projects), 'a visitor cannot see deleted rows');
select pg_temp.check_that(pg_temp.try('select * from public.drafts') = -1, 'a visitor cannot read drafts');
select pg_temp.check_that(pg_temp.try('select * from public.revisions') = -1, 'a visitor cannot read history');
select pg_temp.check_that(pg_temp.try(
  'insert into storage.objects values (''media'', ''x'')') = -1, 'a visitor cannot upload');

reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.check_that((select count(*) = 0 from public.revisions), 'a stranger sees no history');
select pg_temp.check_that(pg_temp.try(
  'insert into public.drafts values (''projects'', gen_random_uuid(), ''{}'')') = -1, 'a stranger cannot draft');
select pg_temp.check_that(pg_temp.try(
  'insert into storage.objects values (''media'', ''x'')') = -1, 'a stranger cannot upload');

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check_that(pg_temp.try(
  'insert into storage.objects values (''media'', ''x'')') = 1, 'the admin can upload');
delete from public.revisions;
update public.projects set position = 5, published = false where title = 'draft';
select pg_temp.check_that((select count(*) = 0 from public.revisions), 'moving or hiding adds no version');
update public.projects set title = 'renamed' where title = 'draft';
select pg_temp.check_that(
  (select snapshot ->> 'title' = 'draft' from public.revisions), 'editing keeps the old version');
insert into public.drafts select 'projects', id, '{}' from public.projects where title = 'renamed';
delete from public.projects where title = 'renamed';
select pg_temp.check_that(
  (select count(*) = 0 from public.revisions) and (select count(*) = 0 from public.drafts),
  'deleting for good removes drafts and history');

-- Settings: everyone reads, only the admin changes.
reset role;
insert into public.settings (key, value) values ('hero', '{"a": 1}');
set role anon;
select pg_temp.check_that((select count(*) = 1 from public.settings), 'a visitor can read settings');
select pg_temp.check_that(pg_temp.try('update public.settings set value = ''{}''') = -1, 'a visitor cannot change settings');
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.check_that(pg_temp.try('update public.settings set value = ''{}''') <= 0, 'a stranger cannot change settings');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check_that(pg_temp.try('update public.settings set value = ''{"a": 2}''') = 1, 'the admin can change settings');
select pg_temp.check_that(
  (select count(*) = 1 from public.revisions where table_name = 'settings'), 'the old setting is kept');

-- Messages: visitors send, only the admin reads.
reset role;
set role anon;
select pg_temp.check_that(public.send_message('A', 'a@b.co', '', 'hello') = 'ok', 'a visitor can send a message');
select pg_temp.check_that(public.send_message('A', 'nope', '', 'hello') = 'invalid', 'a bad address is refused');
select pg_temp.check_that(public.send_message('A', 'a@b.co', '', 'two') = 'ok', 'and a second');
select pg_temp.check_that(public.send_message('A', 'a@b.co', '', 'three') = 'ok', 'and a third');
select pg_temp.check_that(public.send_message('A', 'A@B.co', '', 'four') = 'busy', 'but not a fourth in an hour');
select pg_temp.check_that(pg_temp.try('select * from public.messages') = -1, 'a visitor cannot read messages');
select pg_temp.check_that(pg_temp.try('insert into public.messages (name, email, body) values (''x'', ''x'', ''x'')') = -1, 'or add one directly');
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.check_that((select count(*) = 0 from public.messages), 'a stranger sees no messages');
select pg_temp.check_that(pg_temp.try('delete from public.messages') <= 0, 'a stranger cannot delete them');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check_that((select count(*) = 3 from public.messages), 'the admin reads them');
select pg_temp.check_that(pg_temp.try('update public.messages set read = true') = 3, 'and marks them read');
select pg_temp.check_that(pg_temp.try('delete from public.messages') = 3, 'and deletes them');
reset role;

-- Analytics: visits are added through record_event only; only the admin reads.
reset role;
set role anon;
select pg_temp.check_that(public.record_event('view', '/', '', 'google.com', 'BD', 'phone', 'visitor-1'), 'a visit is recorded');
select pg_temp.check_that(public.record_event('project', '/projects', 'Demo', '', 'BD', 'phone', 'visitor-1'), 'a project click is recorded');
select pg_temp.check_that(public.record_event('scroll', '/', '50', '', 'BD', 'phone', 'visitor-1'), 'and how far down they read');
select pg_temp.check_that(not public.record_event('spam', '/', '', '', '', '', 'visitor-1'), 'an unknown kind is refused');
select pg_temp.check_that(pg_temp.try('select * from public.events') = -1, 'a visitor cannot read visits');
select pg_temp.check_that(pg_temp.try('select public.analytics(7)') = -1, 'or the totals');
select pg_temp.check_that(public.view_total() = 1, 'only how many page views there were');
select pg_temp.check_that(public.record_event('view', '/', '', '', 'BD', 'phone', 'visitor-1') and public.visit_total() = 1, 'and how many visits, however many pages each opened');
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.check_that((public.analytics(7) ->> 'views')::int = 0, 'a stranger gets no numbers');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check_that(
  (select a ->> 'views' = '2' and a ->> 'visitors' = '1' and a ->> 'projects' = '1'
     and jsonb_array_length(a -> 'series') = 7 and jsonb_array_length(a -> 'top') = 6
   from public.analytics(7) a),
  'the admin gets the totals');
reset role;

-- Activity: kept by the database itself; only the admin reads it, nobody
-- changes it.
reset role;
set role anon;
select pg_temp.check_that(pg_temp.try('select * from public.activity') = -1, 'a visitor cannot read the activity');
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.check_that((select count(*) = 0 from public.activity), 'a stranger sees no activity');
select pg_temp.check_that(pg_temp.try('insert into public.activity (area, what) values (''x'', ''x'')') <> 1, 'or adds any');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
delete from public.projects;
insert into public.projects (title, category) values ('Logged', 'software');
update public.projects set published = not published where title = 'Logged';
select pg_temp.check_that(
  (select count(*) from public.activity where title = 'Logged' and what in ('Added', 'Hid', 'Showed')) = 2,
  'adding and hiding are recorded');
update public.settings set value = '{"a": 3}' where key = 'hero';
select pg_temp.check_that(
  (select count(*) > 0 from public.activity where area = 'hero' and what = 'Published'),
  'publishing a section is recorded');
select pg_temp.check_that(pg_temp.try('delete from public.activity') <> 1, 'the record cannot be deleted');
select pg_temp.check_that(pg_temp.try('update public.activity set what = ''x''') <= 0, 'or changed');
reset role;
