-- User-submitted crypto deposit proofs are reviewed before any balance is credited.
create table if not exists public.deposit_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete cascade,
  amount numeric(14, 2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('USDT', 'Litecoin', 'Ethereum', 'Bitcoin')),
  reference text not null unique,
  proof_path text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamptz not null default now()
);

alter table public.deposit_requests enable row level security;
drop policy if exists "Deposit requests: owner can select" on public.deposit_requests;
create policy "Deposit requests: owner can select"
  on public.deposit_requests for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Deposit requests: owner can insert" on public.deposit_requests;
create policy "Deposit requests: owner can insert"
  on public.deposit_requests for insert to authenticated with check (
    auth.uid() = user_id
    and status = 'Pending'
    and exists (select 1 from public.accounts a where a.id = account_id and a.user_id = auth.uid())
  );

create index if not exists deposit_requests_user_created_idx
  on public.deposit_requests (user_id, created_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

drop policy if exists "Payment proofs: owner can upload" on storage.objects;
create policy "Payment proofs: owner can upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Payment proofs: owner can read" on storage.objects;
create policy "Payment proofs: owner can read"
  on storage.objects for select to authenticated
  using (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Payment proofs: owner can delete" on storage.objects;
create policy "Payment proofs: owner can delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
