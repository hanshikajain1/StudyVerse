-- Run once in Supabase: SQL Editor -> New query -> Run.
create table if not exists public.studyverse_data(
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now());
alter table public.studyverse_data enable row level security;
create policy "read own"   on public.studyverse_data for select using (auth.uid()=user_id);
create policy "insert own" on public.studyverse_data for insert with check (auth.uid()=user_id);
create policy "update own" on public.studyverse_data for update using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "delete own" on public.studyverse_data for delete using (auth.uid()=user_id);

-- Hosted-AI usage counter (only the Edge Function's service role touches it; no policies = no client access).
create table if not exists public.ai_usage(
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null, n int not null default 0, primary key(user_id,day));
alter table public.ai_usage enable row level security;
