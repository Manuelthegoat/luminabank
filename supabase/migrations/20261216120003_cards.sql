-- Virtual cards, card transactions, and card applications. Idempotent.

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  last4 text not null,
  exp text not null default '07/29',
  balance numeric(14, 2) not null default 0,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'FROZEN')),
  created_at timestamptz not null default now()
);

alter table public.cards enable row level security;

drop policy if exists "Cards: owner can select" on public.cards;
create policy "Cards: owner can select"
  on public.cards for select using (auth.uid() = user_id);
drop policy if exists "Cards: owner can insert" on public.cards;
create policy "Cards: owner can insert"
  on public.cards for insert with check (auth.uid() = user_id);
drop policy if exists "Cards: owner can update" on public.cards;
create policy "Cards: owner can update"
  on public.cards for update using (auth.uid() = user_id);

create index if not exists cards_user_id_idx on public.cards (user_id);

create table if not exists public.card_transactions (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.cards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('fund', 'withdraw')),
  amount numeric(14, 2) not null check (amount > 0),
  created_at timestamptz not null default now()
);

alter table public.card_transactions enable row level security;

drop policy if exists "Card tx: owner can select" on public.card_transactions;
create policy "Card tx: owner can select"
  on public.card_transactions for select using (auth.uid() = user_id);
drop policy if exists "Card tx: owner can insert" on public.card_transactions;
create policy "Card tx: owner can insert"
  on public.card_transactions for insert with check (auth.uid() = user_id);

create index if not exists card_transactions_card_id_idx on public.card_transactions (card_id);

create table if not exists public.card_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

alter table public.card_applications enable row level security;

drop policy if exists "Card apps: owner can select" on public.card_applications;
create policy "Card apps: owner can select"
  on public.card_applications for select using (auth.uid() = user_id);
drop policy if exists "Card apps: owner can insert" on public.card_applications;
create policy "Card apps: owner can insert"
  on public.card_applications for insert with check (auth.uid() = user_id);

create index if not exists card_applications_user_id_idx on public.card_applications (user_id);
