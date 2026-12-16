-- Support tickets + replies. Idempotent.

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  ref text not null,
  subject text not null,
  message text not null,
  status text not null default 'Open' check (status in ('Open', 'Closed')),
  created_at timestamptz not null default now()
);

alter table public.support_tickets enable row level security;

drop policy if exists "Tickets: owner can select" on public.support_tickets;
create policy "Tickets: owner can select"
  on public.support_tickets for select using (auth.uid() = user_id);
drop policy if exists "Tickets: owner can insert" on public.support_tickets;
create policy "Tickets: owner can insert"
  on public.support_tickets for insert with check (auth.uid() = user_id);
drop policy if exists "Tickets: owner can update" on public.support_tickets;
create policy "Tickets: owner can update"
  on public.support_tickets for update using (auth.uid() = user_id);
drop policy if exists "Tickets: owner can delete" on public.support_tickets;
create policy "Tickets: owner can delete"
  on public.support_tickets for delete using (auth.uid() = user_id);

create index if not exists support_tickets_user_id_idx on public.support_tickets (user_id);

create table if not exists public.ticket_replies (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.ticket_replies enable row level security;

drop policy if exists "Replies: owner can select" on public.ticket_replies;
create policy "Replies: owner can select"
  on public.ticket_replies for select using (auth.uid() = user_id);
drop policy if exists "Replies: owner can insert" on public.ticket_replies;
create policy "Replies: owner can insert"
  on public.ticket_replies for insert with check (auth.uid() = user_id);

create index if not exists ticket_replies_ticket_id_idx on public.ticket_replies (ticket_id);
