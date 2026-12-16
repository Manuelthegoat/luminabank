-- CityBankGo — baseline schema (profiles, accounts, transactions).
-- Idempotent: safe to run against a database where these already exist.

-- ---------- Profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles are viewable by owner" on public.profiles;
create policy "Profiles are viewable by owner"
  on public.profiles for select using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- Automatically create a profile row when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Accounts ----------
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type text not null default 'checking',
  account_number text not null,
  balance numeric(14, 2) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.accounts enable row level security;

drop policy if exists "Accounts: owner can select" on public.accounts;
create policy "Accounts: owner can select"
  on public.accounts for select using (auth.uid() = user_id);
drop policy if exists "Accounts: owner can insert" on public.accounts;
create policy "Accounts: owner can insert"
  on public.accounts for insert with check (auth.uid() = user_id);
drop policy if exists "Accounts: owner can update" on public.accounts;
create policy "Accounts: owner can update"
  on public.accounts for update using (auth.uid() = user_id);
drop policy if exists "Accounts: owner can delete" on public.accounts;
create policy "Accounts: owner can delete"
  on public.accounts for delete using (auth.uid() = user_id);

create index if not exists accounts_user_id_idx on public.accounts (user_id);

-- ---------- Transactions ----------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete cascade,
  type text not null check (type in ('debit', 'credit')),
  amount numeric(14, 2) not null check (amount > 0),
  description text,
  created_at timestamptz not null default now()
);

alter table public.transactions enable row level security;

drop policy if exists "Transactions: owner can select" on public.transactions;
create policy "Transactions: owner can select"
  on public.transactions for select using (auth.uid() = user_id);
drop policy if exists "Transactions: owner can insert" on public.transactions;
create policy "Transactions: owner can insert"
  on public.transactions for insert with check (auth.uid() = user_id);

create index if not exists transactions_user_id_idx on public.transactions (user_id);
create index if not exists transactions_account_id_idx on public.transactions (account_id);
