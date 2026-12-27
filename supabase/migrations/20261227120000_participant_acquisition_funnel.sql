create table if not exists public.academy_enrolments (
 id uuid primary key default gen_random_uuid(),
 full_name text not null,
 email text not null,
 phone text not null,
 state text not null,
 country text not null default 'Nigeria',
 status text not null default 'registered' check (status in ('registered','payment_pending','paid','cancelled','refunded')),
 amount_kobo integer not null default 100000 check (amount_kobo = 100000),
 currency text not null default 'NGN' check (currency = 'NGN'),
 paystack_reference text unique,
 paystack_transaction_id text unique,
 referral_code text,
 utm_source text, utm_medium text, utm_campaign text, utm_content text,
 landing_path text,
 consent_at timestamptz not null default now(),
 paid_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists academy_enrolments_created_idx on public.academy_enrolments(created_at desc);
create index if not exists academy_enrolments_status_created_idx on public.academy_enrolments(status, created_at desc);
create unique index if not exists academy_enrolments_active_email_uidx on public.academy_enrolments(lower(email)) where status in ('registered','payment_pending','paid');
alter table public.academy_enrolments enable row level security;
revoke all on public.academy_enrolments from anon, authenticated;