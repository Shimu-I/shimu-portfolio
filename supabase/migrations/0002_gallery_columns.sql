-- Optional details shown on the project and certificate cards.
alter table public.projects add column tags text, add column image text;
alter table public.certificates
  add column issuer text, add column issued text,
  add column category text, add column image text;
