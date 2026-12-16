-- Crypto wallet (internal balances) + swap history. Idempotent.
-- Closed-loop internal ledger only: no external wallet addresses are stored.

create table if not exists public.crypto_wallets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  btc numeric(24, 8) not null default 0,
  eth numeric(24, 8) not null default 0,
  usdt numeric(24, 8) not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.crypto_wallets enable row level security;

drop policy if exists "Wallet: owner can select" on public.crypto_wallets;
create policy "Wallet: owner can select"
  on public.crypto_wallets for select using (auth.uid() = user_id);
drop policy if exists "Wallet: owner can insert" on public.crypto_wallets;
create policy "Wallet: owner can insert"
  on public.crypto_wallets for insert with check (auth.uid() = user_id);
drop policy if exists "Wallet: owner can update" on public.crypto_wallets;
create policy "Wallet: owner can update"
  on public.crypto_wallets for update using (auth.uid() = user_id);

create table if not exists public.crypto_swaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  from_cur text not null,
  to_cur text not null,
  amount_from numeric(24, 8) not null check (amount_from > 0),
  amount_to numeric(24, 8) not null check (amount_to > 0),
  created_at timestamptz not null default now()
);

alter table public.crypto_swaps enable row level security;

drop policy if exists "Swaps: owner can select" on public.crypto_swaps;
create policy "Swaps: owner can select"
  on public.crypto_swaps for select using (auth.uid() = user_id);
drop policy if exists "Swaps: owner can insert" on public.crypto_swaps;
create policy "Swaps: owner can insert"
  on public.crypto_swaps for insert with check (auth.uid() = user_id);

create index if not exists crypto_swaps_user_id_idx on public.crypto_swaps (user_id);
