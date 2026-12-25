-- What the project cards and their "Read More" window show.
alter table public.projects
  add column subtitle text,
  add column label text,
  add column demo_url text,
  add column problem text,
  add column solution text,
  add column features text,
  add column limitations text,
  add column future_work text,
  add column outcome text,
  add column tech_stack text;
