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

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.user_workspaces to authenticated;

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

-- Prevent storage abuse by capping each user's workspace snapshot at 1 MB
alter table public.user_workspaces
  drop constraint if exists user_workspaces_max_size_chk;

alter table public.user_workspaces
  add constraint user_workspaces_max_size_chk
  check (
    pg_column_size(settings) +
    pg_column_size(filaments) +
    pg_column_size(printers) +
    pg_column_size(history) <= 1048576
  );

-- 2. Self-service account & data deletion RPC (required by Google Play Data Safety)
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;
  delete from public.user_workspaces where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;
