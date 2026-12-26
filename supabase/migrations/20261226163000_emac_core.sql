create extension if not exists pgcrypto;

create table if not exists public.emac_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Designer',
  role text not null default 'learner' check (role in ('learner', 'designer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.emac_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.emac_missions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  client text not null default '',
  skill text not null,
  headline text not null,
  detail text not null default '',
  action text not null default '',
  voice jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.emac_profiles enable row level security;
alter table public.emac_progress enable row level security;
alter table public.emac_missions enable row level security;

create policy "Users read own profile"
  on public.emac_profiles for select
  using (auth.uid() = id);

create policy "Users update own profile"
  on public.emac_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users read own progress"
  on public.emac_progress for select
  using (auth.uid() = user_id);

create policy "Users write own progress"
  on public.emac_progress for insert
  with check (auth.uid() = user_id);

create policy "Users update own progress"
  on public.emac_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Anyone reads published missions"
  on public.emac_missions for select
  using (status = 'published');

create policy "Designers read own missions"
  on public.emac_missions for select
  using (
    auth.uid() = owner_id
    and exists (select 1 from public.emac_profiles p where p.id = auth.uid() and p.role = 'designer')
  );

create policy "Designers insert missions"
  on public.emac_missions for insert
  with check (
    auth.uid() = owner_id
    and exists (select 1 from public.emac_profiles p where p.id = auth.uid() and p.role = 'designer')
  );

create policy "Designers update own missions"
  on public.emac_missions for update
  using (
    auth.uid() = owner_id
    and exists (select 1 from public.emac_profiles p where p.id = auth.uid() and p.role = 'designer')
  )
  with check (auth.uid() = owner_id);

create policy "Designers delete own missions"
  on public.emac_missions for delete
  using (
    auth.uid() = owner_id
    and exists (select 1 from public.emac_profiles p where p.id = auth.uid() and p.role = 'designer')
  );

create or replace function public.emac_create_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.emac_profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'Designer'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists emac_create_profile on auth.users;
create trigger emac_create_profile
  after insert on auth.users
  for each row execute function public.emac_create_profile();
