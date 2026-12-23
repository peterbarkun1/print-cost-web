-- 3D Cost & Profit — Cross-Platform Cloud Sync, Hardened Entitlements & Public Shops Schema
-- Paste this into Supabase Dashboard -> SQL Editor -> Run

create extension if not exists pgcrypto;

-- 1. Single-row user workspace snapshot (fast, atomic sync across Web & Android)
create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  filaments jsonb not null default '[]'::jsonb,
  printers jsonb not null default '[]'::jsonb,
  history jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Strict Row Level Security (each user can ONLY read/write their own workspace; anon has zero access)
alter table public.user_workspaces enable row level security;

revoke all on table public.user_workspaces from public, anon;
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

-- 2. User Entitlements & Anti-Sybil First-25 Founder Lifetime Grants (tamper-proof: read-only from client)
create table if not exists public.user_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free'
    check (plan in ('free', 'founder_lifetime', 'maker_pro', 'shop_pro')),
  founder_number integer unique check (founder_number between 1 and 25),
  canonical_email_hash text unique,
  granted_at timestamptz,
  status text not null default 'active'
    check (status in ('active', 'trialing', 'past_due', 'canceled')),
  payment_provider text,
  external_customer_id text,
  external_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_entitlements add column if not exists canonical_email_hash text;
alter table public.user_entitlements add column if not exists granted_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'user_entitlements_canonical_email_hash_key'
  ) then
    alter table public.user_entitlements
      add constraint user_entitlements_canonical_email_hash_key unique (canonical_email_hash);
  end if;
end;
$$;

alter table public.user_entitlements enable row level security;

-- Privacy & tamper-proofing: only expose safe plan columns to the owning authenticated user
revoke all on table public.user_entitlements from public, anon, authenticated;
grant select (user_id, plan, founder_number, status, current_period_end, created_at) on table public.user_entitlements to authenticated;

drop policy if exists "Users can view their own entitlement" on public.user_entitlements;
create policy "Users can view their own entitlement"
  on public.user_entitlements
  for select
  using (auth.uid() = user_id);

-- Canonicalize email & reject disposable temp-mail domains (returns NULL if invalid/disposable)
create or replace function public.normalize_founder_email(raw_email text)
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  cleaned text;
  at_pos integer;
  local_part text;
  domain_part text;
begin
  cleaned := lower(btrim(coalesce(raw_email, '')));
  at_pos := position('@' in cleaned);
  if at_pos <= 1 or at_pos >= length(cleaned) then
    return null;
  end if;

  local_part := substring(cleaned from 1 for at_pos - 1);
  domain_part := substring(cleaned from at_pos + 1);

  -- Normalize googlemail.com -> gmail.com
  if domain_part = 'googlemail.com' then
    domain_part := 'gmail.com';
  end if;

  -- Block disposable / throwaway email providers from consuming Founder Lifetime slots
  if domain_part = any (array[
    'mailinator.com', 'yopmail.com', 'tempmail.com', 'temp-mail.org', '10minutemail.com',
    'guerrillamail.com', 'sharklasers.com', 'grr.la', 'trashmail.com', 'dispostable.com',
    'maildrop.cc', 'getnada.com', 'mohmal.com', 'fakeinbox.com', 'mailnesia.com',
    'throwawaymail.com', 'mintemail.com', 'burnermail.io', 'emailondeck.com', 'tempr.email'
  ]) then
    return null;
  end if;

  -- Strip '+alias' subaddressing on all providers (blocks user+1@..., user+2@...)
  local_part := split_part(local_part, '+', 1);

  -- Strip dot tricks on Gmail (e.v.i.l@gmail.com -> evil@gmail.com)
  if domain_part = 'gmail.com' then
    local_part := replace(local_part, '.', '');
  end if;

  if local_part = '' then
    return null;
  end if;

  return local_part || '@' || domain_part;
end;
$$;

revoke all on function public.normalize_founder_email(text) from public, anon, authenticated;

-- Anti-Sybil trigger:
-- 1. Unverified email signups get 'free' (0 founder slots consumed until email_confirmed_at is set).
-- 2. Disposable domains & duplicate canonical emails (+alias / gmail dots) cannot claim a slot.
-- 3. Global anti-burst cap: max 2 automated founder grants per rolling 15-minute window.
-- 4. Assigns the lowest free slot in 1..25 so revoked/deleted fake accounts return their slot to real users.
create or replace function public.handle_new_user_entitlement()
returns trigger
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  norm_email text;
  email_hash text;
  recent_burst_cnt integer;
  next_slot integer;
  existing_plan text;
begin
  perform pg_advisory_xact_lock(73487901);

  if lower(coalesce(new.email, '')) = 'peterbarkun@gmail.com' then
    insert into public.user_entitlements (user_id, plan, status, payment_provider)
    values (new.id, 'shop_pro', 'active', 'owner')
    on conflict (user_id) do update
      set plan = 'shop_pro', status = 'active', payment_provider = 'owner', updated_at = now();
    return new;
  end if;

  select plan into existing_plan
    from public.user_entitlements
   where user_id = new.id;

  -- Already holds a paid or founder plan -> keep intact
  if existing_plan in ('founder_lifetime', 'maker_pro', 'shop_pro') then
    return new;
  end if;

  -- Gate 1: Require confirmed email ownership (Google OAuth sets this immediately; Email+Password requires clicking confirmation link)
  if new.email_confirmed_at is null then
    insert into public.user_entitlements (user_id, plan, status)
    values (new.id, 'free', 'active')
    on conflict (user_id) do nothing;
    return new;
  end if;

  -- Gate 2: Canonical email validation & disposable domain rejection
  norm_email := public.normalize_founder_email(new.email);
  if norm_email is null then
    insert into public.user_entitlements (user_id, plan, status)
    values (new.id, 'free', 'active')
    on conflict (user_id) do nothing;
    return new;
  end if;

  email_hash := encode(extensions.digest(norm_email, 'sha256'), 'hex');

  -- Gate 3: Block duplicate canonical email (+tag or Gmail dot aliases)
  if exists (
    select 1 from public.user_entitlements
     where canonical_email_hash = email_hash
       and user_id <> new.id
  ) then
    insert into public.user_entitlements (user_id, plan, status)
    values (new.id, 'free', 'active')
    on conflict (user_id) do nothing;
    return new;
  end if;

  -- Gate 4: Anti-burst velocity limit (max 2 auto-grants within any 15-minute window)
  select count(*)::integer
    into recent_burst_cnt
    from public.user_entitlements
   where founder_number is not null
     and granted_at is not null
     and granted_at > (now() - interval '15 minutes');

  if recent_burst_cnt >= 2 then
    insert into public.user_entitlements (user_id, plan, status)
    values (new.id, 'free', 'active')
    on conflict (user_id) do nothing;
    return new;
  end if;

  -- Gate 5: Pick lowest available slot 1..25 (recycles revoked/deleted slots automatically)
  select s
    into next_slot
    from generate_series(1, 25) as s
   where not exists (
     select 1 from public.user_entitlements where founder_number = s
   )
   order by s asc
   limit 1;

  if next_slot is not null then
    insert into public.user_entitlements (
      user_id, plan, founder_number, canonical_email_hash, granted_at, status, payment_provider
    )
    values (
      new.id, 'founder_lifetime', next_slot, email_hash, now(), 'active', 'founder_grant'
    )
    on conflict (user_id) do update
      set plan = 'founder_lifetime',
          founder_number = next_slot,
          canonical_email_hash = email_hash,
          granted_at = now(),
          status = 'active',
          payment_provider = 'founder_grant',
          updated_at = now();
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
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.handle_new_user_entitlement();

-- Backfill canonical_email_hash & historical granted_at on existing Founder rows
do $$
declare
  rec record;
  norm_email text;
begin
  perform pg_advisory_xact_lock(73487901);

  for rec in
    select e.user_id, u.email, u.created_at
      from public.user_entitlements e
      join auth.users u on u.id = e.user_id
     where e.founder_number is not null
  loop
    norm_email := public.normalize_founder_email(rec.email);
    update public.user_entitlements
       set canonical_email_hash = case
             when norm_email is not null then encode(extensions.digest(norm_email, 'sha256'), 'hex')
             else canonical_email_hash
           end,
           granted_at = coalesce(granted_at, rec.created_at)
     where user_id = rec.user_id;
  end loop;
end;
$$;

-- Admin-only helper (SQL Editor / service_role only) to revoke a suspicious founder slot & return it to the pool
create or replace function public.admin_revoke_founder_slot(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.user_entitlements
     set plan = 'free',
         founder_number = null,
         payment_provider = 'revoked_abuse',
         updated_at = now()
   where user_id = target_user_id;
end;
$$;

revoke all on function public.admin_revoke_founder_slot(uuid) from public, anon, authenticated;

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
  constraint public_shops_config_max_size_chk check (pg_column_size(public_config) <= 262144),
  constraint public_shops_safe_contact_url_chk check (
    contact_url = '' or contact_url ~* '^(https?://|mailto:|tg://)'
  )
);

alter table public.public_shops drop constraint if exists public_shops_safe_contact_url_chk;
alter table public.public_shops
  add constraint public_shops_safe_contact_url_chk check (
    contact_url = '' or contact_url ~* '^(https?://|mailto:|tg://)'
  );

alter table public.public_shops enable row level security;

-- Column-level privacy: anonymous visitors NEVER get SELECT permission on owner_id UUID
revoke all on table public.public_shops from public, anon, authenticated;
grant select (id, slug, is_active, shop_name, currency_symbol, contact_url, public_config, updated_at)
  on table public.public_shops to anon;
grant select, insert, update, delete on table public.public_shops to authenticated;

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
