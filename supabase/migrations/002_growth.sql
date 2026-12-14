-- Kharcha update 2: Family plan, Lifetime deal, referrals, Tax Pro and the CA plan.
-- Safe to run more than once. Paste into Supabase → SQL Editor → New query → Run.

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
