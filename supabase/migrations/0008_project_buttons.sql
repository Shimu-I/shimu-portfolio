-- Tabs can be added and renamed in the admin, and the filters are back.
alter table public.projects drop constraint projects_category_check;
alter table public.projects add column filters text,
  add column extra1_title text,
  add column extra1 text,
  add column extra2_title text,
  add column extra2 text;

update public.projects set filters = 'research,ml'
  where title = 'Beyond Popularity' and filters is null;
update public.projects set filters = 'research,ml,vision'
  where title = 'Deepfake Localization' and filters is null;
update public.projects set filters = 'research,ml,vision'
  where title = 'Beyond the Needle' and filters is null;
update public.projects set filters = 'software,ml'
  where title = 'Personal Study Room' and filters is null;
update public.projects set filters = 'software,ml'
  where title = 'DocOcto' and filters is null;
update public.projects set filters = 'software,ml'
  where title = 'AI Document Analyst' and filters is null;
update public.projects set filters = 'software,ml'
  where title = 'Sentiment Analysis' and filters is null;
update public.projects set filters = 'software'
  where title = 'Scribble' and filters is null;
update public.projects set filters = 'software,others'
  where title = 'Smart Battery Alert' and filters is null;
