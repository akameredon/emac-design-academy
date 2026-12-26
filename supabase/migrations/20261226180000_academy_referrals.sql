alter table public.academy_profiles add column if not exists referral_code text;
create unique index if not exists academy_profiles_referral_code_uidx on public.academy_profiles (referral_code) where referral_code is not null;

create table if not exists public.academy_referral_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);
create table if not exists public.academy_referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referred_id uuid not null references auth.users(id) on delete cascade,
  code text not null,
  status text not null default 'joined' check (status in ('joined', 'qualified')),
  qualified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (referred_id),
  check (referrer_id <> referred_id)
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

alter table public.academy_referral_codes enable row level security;
alter table public.academy_referrals enable row level security;
alter table public.academy_referral_earnings enable row level security;

drop policy if exists public_read_referral_codes on public.academy_referral_codes;
create policy public_read_referral_codes on public.academy_referral_codes for select to anon, authenticated using (true);
drop policy if exists own_referral_code_insert on public.academy_referral_codes;
create policy own_referral_code_insert on public.academy_referral_codes for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists read_own_referrals on public.academy_referrals;
create policy read_own_referrals on public.academy_referrals for select to authenticated using (referrer_id = (select auth.uid()) or referred_id = (select auth.uid()));
drop policy if exists register_referral on public.academy_referrals;
create policy register_referral on public.academy_referrals for insert to authenticated with check (
  referred_id = (select auth.uid())
  and referrer_id <> (select auth.uid())
  and exists (select 1 from public.academy_referral_codes c where c.user_id = academy_referrals.referrer_id and c.code = academy_referrals.code)
);

drop policy if exists read_own_referral_earnings on public.academy_referral_earnings;
create policy read_own_referral_earnings on public.academy_referral_earnings for select to authenticated using (referrer_id = (select auth.uid()));

revoke all on public.academy_referral_codes from anon, authenticated;
revoke all on public.academy_referrals from anon, authenticated;
revoke all on public.academy_referral_earnings from anon, authenticated;
grant select on public.academy_referral_codes to anon, authenticated;
grant insert on public.academy_referral_codes to authenticated;
grant select, insert on public.academy_referrals to authenticated;
grant select on public.academy_referral_earnings to authenticated;

create index if not exists academy_referrals_referrer_idx on public.academy_referrals (referrer_id);
create index if not exists academy_referral_earnings_referrer_idx on public.academy_referral_earnings (referrer_id, created_at desc);
