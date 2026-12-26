create table if not exists public.nexvor_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  summary text not null,
  body text not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.nexvor_posts enable row level security;
revoke all on public.nexvor_posts from anon, authenticated;
grant all on public.nexvor_posts to service_role;
