-- Kharcha update 3: UPI pay links for split bills. Safe to run more than once.
-- Each row is one friend's share. Anyone with the link can see the payee's name, UPI ID, what it's for and the amount,
-- which is what the friend needs to pay. Friends' phone numbers are never stored here.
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
