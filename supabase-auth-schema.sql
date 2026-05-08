create extension if not exists pgcrypto;

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  password_salt text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.app_sessions (
  token_hash text primary key,
  user_id uuid not null references public.app_users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_colleges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  college_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, college_id)
);

create table if not exists public.saved_comparisons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  pair_key text not null,
  left_college_id text not null,
  right_college_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, pair_key)
);

alter table public.app_users enable row level security;
alter table public.app_sessions enable row level security;
alter table public.saved_colleges enable row level security;
alter table public.saved_comparisons enable row level security;

drop policy if exists "anon manage app_users" on public.app_users;
create policy "anon manage app_users"
on public.app_users
for all
to anon
using (true)
with check (true);

drop policy if exists "anon manage app_sessions" on public.app_sessions;
create policy "anon manage app_sessions"
on public.app_sessions
for all
to anon
using (true)
with check (true);

drop policy if exists "anon manage saved_colleges" on public.saved_colleges;
create policy "anon manage saved_colleges"
on public.saved_colleges
for all
to anon
using (true)
with check (true);

drop policy if exists "anon manage saved_comparisons" on public.saved_comparisons;
create policy "anon manage saved_comparisons"
on public.saved_comparisons
for all
to anon
using (true)
with check (true);
