-- Grant applications. Idempotent.

create table if not exists public.grant_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  ref text not null,
  category text not null,
  applicant text not null,
  amount numeric(14, 2) not null check (amount > 0),
  purpose text,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

alter table public.grant_applications enable row level security;

drop policy if exists "Grants: owner can select" on public.grant_applications;
create policy "Grants: owner can select"
  on public.grant_applications for select using (auth.uid() = user_id);
drop policy if exists "Grants: owner can insert" on public.grant_applications;
create policy "Grants: owner can insert"
  on public.grant_applications for insert with check (auth.uid() = user_id);

create index if not exists grant_applications_user_id_idx on public.grant_applications (user_id);
