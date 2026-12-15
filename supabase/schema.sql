-- 3D Cost & Profit — Cross-Platform Cloud Sync Schema (Web + iOS PWA + Android)
-- Paste this into Supabase Dashboard -> SQL Editor -> Run

-- 1. Single-row user workspace snapshot (fast, atomic sync across Web & Android)
create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  filaments jsonb not null default '[]'::jsonb,
  printers jsonb not null default '[]'::jsonb,
  history jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (each user can ONLY read/write their own workspace)
alter table public.user_workspaces enable row level security;

create policy "Users can view their own workspace"
  on public.user_workspaces
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own workspace"
  on public.user_workspaces
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own workspace"
  on public.user_workspaces
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own workspace"
  on public.user_workspaces
  for delete
  using (auth.uid() = user_id);
