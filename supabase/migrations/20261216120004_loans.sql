-- Loan applications & repayment tracking. Idempotent.

create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  ref text not null,
  type text not null,
  apr numeric(5, 2) not null,
  amount numeric(14, 2) not null check (amount > 0),
  months int not null check (months > 0),
  monthly numeric(14, 2) not null,
  total numeric(14, 2) not null,
  repaid numeric(14, 2) not null default 0,
  purpose text,
  status text not null default 'Pending' check (status in ('Pending', 'Active', 'Paid')),
  created_at timestamptz not null default now()
);

alter table public.loans enable row level security;

drop policy if exists "Loans: owner can select" on public.loans;
create policy "Loans: owner can select"
  on public.loans for select using (auth.uid() = user_id);
drop policy if exists "Loans: owner can insert" on public.loans;
create policy "Loans: owner can insert"
  on public.loans for insert with check (auth.uid() = user_id);
drop policy if exists "Loans: owner can update" on public.loans;
create policy "Loans: owner can update"
  on public.loans for update using (auth.uid() = user_id);

create index if not exists loans_user_id_idx on public.loans (user_id);
