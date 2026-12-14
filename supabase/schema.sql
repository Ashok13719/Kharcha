-- Kharcha: database schema for Supabase
-- Paste this whole file into Supabase → SQL Editor → New query → Run.

-- 1. Profiles: one row per user. Holds trial, subscription and admin flags.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  name text,
  created_at timestamptz not null default now(),
  trial_ends_at timestamptz not null default now() + interval '7 days',
  comp_until timestamptz,                 -- free access granted by an admin
  plan text,                              -- 'monthly' | 'yearly'
  sub_id text,                            -- Razorpay subscription id
  sub_status text,                        -- created | authenticated | active | pending | halted | cancelled | completed
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  is_admin boolean not null default false,
  last_seen_at timestamptz
);

-- 2. Each user's tracker data (transactions, categories, rules, budgets) as one JSON document.
create table if not exists public.user_data (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Payments received through Razorpay (written by the webhook).
create table if not exists public.payments (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete set null,
  razorpay_payment_id text unique,
  sub_id text,
  amount numeric not null default 0,      -- in rupees
  currency text default 'INR',
  status text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.user_data enable row level security;
alter table public.payments enable row level security;

-- Does this user currently have access (trial, gifted, paid or admin)?
create or replace function public.has_access(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles p where p.id = uid and (
      p.is_admin
      or p.trial_ends_at > now()
      or (p.comp_until is not null and p.comp_until > now())
      or (p.sub_status in ('active','authenticated') and (p.current_period_end is null or p.current_period_end > now()))
    )
  );
$$;

-- Users can read their own profile and payments. Only the server (service role) changes them.
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for select using (id = auth.uid());

drop policy if exists "own payments" on public.payments;
create policy "own payments" on public.payments for select using (user_id = auth.uid());

-- Users can always read their own data, but can only save while they have access.
drop policy if exists "read own data" on public.user_data;
create policy "read own data" on public.user_data for select using (user_id = auth.uid());
drop policy if exists "insert own data" on public.user_data;
create policy "insert own data" on public.user_data for insert with check (user_id = auth.uid() and public.has_access(auth.uid()));
drop policy if exists "update own data" on public.user_data;
create policy "update own data" on public.user_data for update using (user_id = auth.uid()) with check (user_id = auth.uid() and public.has_access(auth.uid()));

-- Create a profile automatically when someone signs up (starts the 7-day trial).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lets the app record when a user was last active (shown in the admin panel).
create or replace function public.touch()
returns void language sql security definer set search_path = public as $$
  update profiles set last_seen_at = now() where id = auth.uid();
$$;
grant execute on function public.touch() to authenticated;
grant execute on function public.has_access(uuid) to authenticated;

-- Table access for signed-in users (row level security above still limits them to their own rows).
grant select on public.profiles to authenticated;
grant select on public.payments to authenticated;
grant select, insert, update on public.user_data to authenticated;

-- AFTER you sign up on your own website, run this once (with your email) to become the admin:
-- update public.profiles set is_admin = true where email = 'you@example.com';

-- ---------------------------------------------------------------------------------------------
-- Update 2 (Family, Lifetime, referrals, Tax Pro, CA plan). Also in migrations/002_growth.sql.

alter table public.profiles add column if not exists family_owner uuid references public.profiles(id) on delete set null;
alter table public.profiles add column if not exists ref_code text unique;
alter table public.profiles add column if not exists referred_by uuid references public.profiles(id) on delete set null;
alter table public.profiles add column if not exists ref_rewarded boolean not null default false;
alter table public.profiles add column if not exists ref_count int not null default 0;
alter table public.profiles add column if not exists tax_pro_until timestamptz;
alter table public.profiles add column if not exists ca_until timestamptz;
alter table public.profiles add column if not exists ca_code text unique;
alter table public.profiles add column if not exists ca_name text;
alter table public.profiles add column if not exists ca_pub jsonb;
alter table public.payments add column if not exists plan text;

-- Family invitations (owner → email). Only the server reads or writes these.
create table if not exists public.family_invites (
  owner uuid not null references public.profiles(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  primary key (owner, email)
);
alter table public.family_invites enable row level security;

-- Tax summaries a client sends to their CA. "blob" is encrypted in the client's browser with the
-- CA's public key, so neither Kharcha nor anyone with database access can read it.
create table if not exists public.ca_shares (
  ca uuid not null references public.profiles(id) on delete cascade,
  client uuid not null references public.profiles(id) on delete cascade,
  tax_year int not null,
  client_name text,
  client_email text,
  blob jsonb not null,
  created_at timestamptz not null default now(),
  primary key (ca, client, tax_year)
);
alter table public.ca_shares enable row level security;

create index if not exists profiles_family_owner on public.profiles(family_owner);
create index if not exists payments_plan on public.payments(plan);

-- Update 3 (UPI pay links). Also in migrations/003_pay_links.sql.
create table if not exists public.pay_links (
  code text primary key,
  grp text not null,
  owner uuid not null references public.profiles(id) on delete cascade,
  payee_name text not null,
  upi text not null,
  title text not null,
  person_name text not null,
  amount numeric(12,2) not null check (amount > 0),
  status text not null default 'open' check (status in ('open','claimed','paid')),
  claimed_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.pay_links enable row level security;
create index if not exists pay_links_owner on public.pay_links(owner, created_at desc);
