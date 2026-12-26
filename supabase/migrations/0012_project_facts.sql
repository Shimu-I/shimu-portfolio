-- The "Read More" window: any number of facts and sections (JSON lists), and
-- the words on its two links. Empty means the standard ones.
alter table public.projects add column facts text,
  add column sections text,
  add column highlights text,
  add column code_text text,
  add column more_text text,
  add column text_scroll text;
