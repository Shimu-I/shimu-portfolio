create table public.projects (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('research','software','thesis')),
  title text not null, summary text not null default '', url text,
  created_at timestamptz not null default now()
);
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null, summary text not null default '', url text,
  created_at timestamptz not null default now()
);
-- Visitors can read. No write policies, so only the Supabase dashboard can edit for now.
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
create policy "public read" on public.projects for select using (true);
create policy "public read" on public.certificates for select using (true);
grant select on public.projects, public.certificates to anon, authenticated;
