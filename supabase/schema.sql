-- 3D Cost & Profit — Cross-Platform Cloud Sync, Entitlements & Public Shops Schema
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

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.user_workspaces to authenticated;

drop policy if exists "Users can view their own workspace" on public.user_workspaces;
create policy "Users can view their own workspace"
  on public.user_workspaces
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own workspace" on public.user_workspaces;
create policy "Users can insert their own workspace"
  on public.user_workspaces
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own workspace" on public.user_workspaces;
create policy "Users can update their own workspace"
  on public.user_workspaces
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own workspace" on public.user_workspaces;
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

-- 2. User Entitlements & First-25 Founder Lifetime Grants (tamper-proof: read-only from client)
create table if not exists public.user_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free'
    check (plan in ('free', 'founder_lifetime', 'maker_pro', 'shop_pro')),
  founder_number integer unique check (founder_number between 1 and 25),
  status text not null default 'active'
    check (status in ('active', 'trialing', 'past_due', 'canceled')),
  payment_provider text,
  external_customer_id text,
  external_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_entitlements enable row level security;

revoke all on table public.user_entitlements from public, anon, authenticated;
grant select on table public.user_entitlements to authenticated;

drop policy if exists "Users can view their own entitlement" on public.user_entitlements;
create policy "Users can view their own entitlement"
  on public.user_entitlements
  for select
  using (auth.uid() = user_id);

create or replace function public.handle_new_user_entitlement()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  claimed_cnt integer;
begin
  perform pg_advisory_xact_lock(73487901);

  if lower(coalesce(new.email, '')) = 'peterbarkun@gmail.com' then
    insert into public.user_entitlements (user_id, plan, status, payment_provider)
    values (new.id, 'shop_pro', 'active', 'owner')
    on conflict (user_id) do nothing;
    return new;
  end if;

  select count(*)::integer
    into claimed_cnt
    from public.user_entitlements
   where founder_number is not null;

  if claimed_cnt < 25 then
    insert into public.user_entitlements (user_id, plan, founder_number, status, payment_provider)
    values (new.id, 'founder_lifetime', claimed_cnt + 1, 'active', 'founder_grant')
    on conflict (user_id) do nothing;
  else
    insert into public.user_entitlements (user_id, plan, status)
    values (new.id, 'free', 'active')
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_entitlement on auth.users;
create trigger on_auth_user_created_entitlement
  after insert on auth.users
  for each row execute function public.handle_new_user_entitlement();

-- Backfill existing users (owner -> shop_pro; first 25 real users ordered by created_at -> founder_lifetime #1..#25)
do $$
declare
  u record;
  claimed_cnt integer;
begin
  perform pg_advisory_xact_lock(73487901);

  for u in
    select id, email
      from auth.users
     order by created_at asc
  loop
    if exists (select 1 from public.user_entitlements where user_id = u.id) then
      continue;
    end if;

    if lower(coalesce(u.email, '')) = 'peterbarkun@gmail.com' then
      insert into public.user_entitlements (user_id, plan, status, payment_provider)
      values (u.id, 'shop_pro', 'active', 'owner')
      on conflict (user_id) do nothing;
    else
      select count(*)::integer
        into claimed_cnt
        from public.user_entitlements
       where founder_number is not null;

      if claimed_cnt < 25 then
        insert into public.user_entitlements (user_id, plan, founder_number, status, payment_provider)
        values (u.id, 'founder_lifetime', claimed_cnt + 1, 'active', 'founder_grant')
        on conflict (user_id) do nothing;
      else
        insert into public.user_entitlements (user_id, plan, status)
        values (u.id, 'free', 'active')
        on conflict (user_id) do nothing;
      end if;
    end if;
  end loop;
end;
$$;

-- Safe public RPC returning founder spot counter without exposing user PII
create or replace function public.get_founder_spots_status()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  claimed_cnt integer;
  total_spots constant integer := 25;
begin
  select least(count(*)::integer, total_spots)
    into claimed_cnt
    from public.user_entitlements
   where founder_number is not null;

  return jsonb_build_object(
    'total', total_spots,
    'claimed', claimed_cnt,
    'remaining', greatest(total_spots - claimed_cnt, 0)
  );
end;
$$;

revoke all on function public.get_founder_spots_status() from public;
grant execute on function public.get_founder_spots_status() to anon, authenticated;

-- 3. Public Shops foundation (for upcoming /q/[shopSlug] Instant Quote Link)
create table if not exists public.public_shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique not null references auth.users(id) on delete cascade,
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,40}$'),
  is_active boolean not null default false,
  shop_name text not null default '',
  currency_symbol text not null default '$',
  contact_url text not null default '',
  public_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint public_shops_config_max_size_chk check (pg_column_size(public_config) <= 262144)
);

alter table public.public_shops enable row level security;

grant select on table public.public_shops to anon, authenticated;
grant insert, update, delete on table public.public_shops to authenticated;

drop policy if exists "Anyone can view active public shops" on public.public_shops;
create policy "Anyone can view active public shops"
  on public.public_shops
  for select
  using (is_active = true or auth.uid() = owner_id);

drop policy if exists "Owners can insert their own shop" on public.public_shops;
create policy "Owners can insert their own shop"
  on public.public_shops
  for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can update their own shop" on public.public_shops;
create policy "Owners can update their own shop"
  on public.public_shops
  for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can delete their own shop" on public.public_shops;
create policy "Owners can delete their own shop"
  on public.public_shops
  for delete
  using (auth.uid() = owner_id);

-- 4. Self-service account & data deletion RPC (required by Google Play Data Safety & GDPR)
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
  delete from public.public_shops where owner_id = uid;
  delete from public.user_entitlements where user_id = uid;
  delete from public.user_workspaces where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;
