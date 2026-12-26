create extension if not exists pgcrypto;

create table if not exists public.academy_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  progress jsonb not null default '{}'::jsonb,
  referral_code text,
  updated_at timestamptz not null default now()
);
create table if not exists public.academy_designers (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.academy_missions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);
create table if not exists public.academy_referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referred_id uuid not null references auth.users(id) on delete cascade,
  code text not null,
  status text not null default 'joined' check (status in ('joined', 'qualified')),
  qualified_at timestamptz,
  created_at timestamptz not null default now(),
  unique(referred_id)
);
create table if not exists public.academy_referral_earnings (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referred_id uuid not null references auth.users(id) on delete cascade,
  job_id text,
  client_paid numeric(12,2) not null check (client_paid >= 0),
  rate_percent numeric(5,2) not null check (rate_percent >= 0),
  amount numeric(12,2) not null check (amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'paid', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.academy_profiles enable row level security;
alter table public.academy_designers enable row level security;
alter table public.academy_missions enable row level security;
alter table public.academy_referrals enable row level security;
alter table public.academy_referral_earnings enable row level security;

drop policy if exists own_profile on public.academy_profiles;
drop policy if exists own_profile_select on public.academy_profiles;
drop policy if exists own_profile_insert on public.academy_profiles;
drop policy if exists own_profile_update on public.academy_profiles;
create policy own_profile_select on public.academy_profiles for select to authenticated using (id = (select auth.uid()));
create policy own_profile_insert on public.academy_profiles for insert to authenticated with check (id = (select auth.uid()));
create policy own_profile_update on public.academy_profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists own_designer on public.academy_designers;
create policy own_designer on public.academy_designers for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists read_missions on public.academy_missions;
drop policy if exists insert_missions on public.academy_missions;
drop policy if exists update_missions on public.academy_missions;
drop policy if exists delete_missions on public.academy_missions;
create policy read_missions on public.academy_missions for select to anon, authenticated using (status = 'published' or owner_id = (select auth.uid()));
create policy insert_missions on public.academy_missions for insert to authenticated with check (owner_id = (select auth.uid()) and exists (select 1 from public.academy_designers d where d.user_id = (select auth.uid())));
create policy update_missions on public.academy_missions for update to authenticated using (owner_id = (select auth.uid()) and exists (select 1 from public.academy_designers d where d.user_id = (select auth.uid()))) with check (owner_id = (select auth.uid()) and exists (select 1 from public.academy_designers d where d.user_id = (select auth.uid())));
create policy delete_missions on public.academy_missions for delete to authenticated using (owner_id = (select auth.uid()) and exists (select 1 from public.academy_designers d where d.user_id = (select auth.uid())));

drop policy if exists read_own_referrals on public.academy_referrals;
create policy read_own_referrals on public.academy_referrals for select to authenticated using (referrer_id = (select auth.uid()) or referred_id = (select auth.uid()));
drop policy if exists register_referral on public.academy_referrals;
create policy register_referral on public.academy_referrals for insert to authenticated with check (referred_id = (select auth.uid()) and referrer_id <> (select auth.uid()));

drop policy if exists read_own_referral_earnings on public.academy_referral_earnings;
create policy read_own_referral_earnings on public.academy_referral_earnings for select to authenticated using (referrer_id = (select auth.uid()));

revoke all on public.academy_profiles from anon, authenticated;
revoke all on public.academy_designers from anon, authenticated;
revoke all on public.academy_missions from anon, authenticated;
revoke all on public.academy_referrals from anon, authenticated;
revoke all on public.academy_referral_earnings from anon, authenticated;
grant select, insert, update on public.academy_profiles to authenticated;
grant select on public.academy_designers to authenticated;
grant select on public.academy_missions to anon, authenticated;
grant insert, update, delete on public.academy_missions to authenticated;
grant select, insert on public.academy_referrals to authenticated;
grant select on public.academy_referral_earnings to authenticated;

create index if not exists academy_missions_published_updated_idx on public.academy_missions (updated_at desc) where status = 'published';
create index if not exists academy_missions_owner_updated_idx on public.academy_missions (owner_id, updated_at desc);
create index if not exists academy_referrals_referrer_idx on public.academy_referrals (referrer_id);
