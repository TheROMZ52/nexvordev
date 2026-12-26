create table if not exists public.nexvor_forum_topics (
  id uuid primary key default gen_random_uuid(),
  author text not null check (char_length(author) between 2 and 40),
  title text not null check (char_length(title) between 4 and 120),
  body text not null check (char_length(body) between 2 and 4000),
  locked boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.nexvor_forum_replies (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.nexvor_forum_topics(id) on delete cascade,
  author text not null check (char_length(author) between 2 and 40),
  body text not null check (char_length(body) between 2 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists nexvor_forum_replies_topic on public.nexvor_forum_replies (topic_id, created_at);
alter table public.nexvor_forum_topics enable row level security;
alter table public.nexvor_forum_replies enable row level security;
revoke all on public.nexvor_forum_topics, public.nexvor_forum_replies from anon, authenticated;
grant all on public.nexvor_forum_topics, public.nexvor_forum_replies to service_role;
