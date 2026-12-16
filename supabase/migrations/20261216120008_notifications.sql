-- In-app notifications. Money RPCs create them automatically; clients may also
-- push their own via push_notification(). Idempotent.

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

drop policy if exists "Notifications: owner can select" on public.notifications;
create policy "Notifications: owner can select"
  on public.notifications for select using (auth.uid() = user_id);
drop policy if exists "Notifications: owner can insert" on public.notifications;
create policy "Notifications: owner can insert"
  on public.notifications for insert with check (auth.uid() = user_id);
drop policy if exists "Notifications: owner can update" on public.notifications;
create policy "Notifications: owner can update"
  on public.notifications for update using (auth.uid() = user_id);

create index if not exists notifications_user_id_idx on public.notifications (user_id, created_at desc);

create or replace function public.push_notification(p_title text, p_body text)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, title, body) values (auth.uid(), p_title, p_body);
$$;

grant execute on function public.push_notification(text, text) to authenticated;

-- Fixed amount formatter for notification bodies.
create or replace function public.fmt_usd(p numeric)
returns text language sql immutable as $$ select '$' || to_char(p, 'FM999999990.00'); $$;

-- ---------- Money RPCs, now emitting notifications ----------
create or replace function public.app_add_funds(p_account uuid, p_amount numeric, p_description text)
returns void language plpgsql security definer set search_path = public as $$
declare acct public.accounts;
begin
  select * into acct from public.accounts where id = p_account and user_id = auth.uid();
  if not found then raise exception 'Account not found.'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'Enter a valid amount.'; end if;
  update public.accounts set balance = balance + p_amount where id = acct.id;
  insert into public.transactions (user_id, account_id, type, amount, description)
    values (auth.uid(), acct.id, 'credit', p_amount, coalesce(nullif(trim(p_description), ''), 'Deposit'));
  insert into public.notifications (user_id, title, body)
    values (auth.uid(), 'Funds Added', public.fmt_usd(p_amount) || ' credited to your ' || acct.name || ' account.');
end; $$;

create or replace function public.app_debit(p_account uuid, p_amount numeric, p_description text)
returns void language plpgsql security definer set search_path = public as $$
declare acct public.accounts; t text;
begin
  select * into acct from public.accounts where id = p_account and user_id = auth.uid();
  if not found then raise exception 'Account not found.'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'Enter a valid amount.'; end if;
  if acct.balance < p_amount then raise exception 'Insufficient funds.'; end if;
  update public.accounts set balance = balance - p_amount where id = acct.id;
  insert into public.transactions (user_id, account_id, type, amount, description)
    values (auth.uid(), acct.id, 'debit', p_amount, coalesce(nullif(trim(p_description), ''), 'Payment'));

  t := case
    when p_description like 'Swap %' then 'Crypto Swap Completed'
    when p_description like 'Bill payment%' then 'Bill Payment Submitted'
    when p_description like 'Card funding%' then 'Card Funded'
    when p_description like '%wire%' then 'Wire Sent'
    when p_description like 'Loan repayment%' then 'Loan Repayment'
    else 'Payment Sent'
  end;
  insert into public.notifications (user_id, title, body)
    values (auth.uid(), t, public.fmt_usd(p_amount) || ' — ' || coalesce(nullif(trim(p_description), ''), 'Payment'));
end; $$;

create or replace function public.app_transfer(p_from uuid, p_to uuid, p_amount numeric, p_memo text, p_pin text)
returns void language plpgsql security definer set search_path = public as $$
declare f public.accounts; t public.accounts; lbl text;
begin
  if not public.verify_pin(p_pin) then raise exception 'Incorrect transaction PIN.'; end if;
  if p_from = p_to then raise exception 'Choose two different accounts.'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'Enter a valid amount.'; end if;
  select * into f from public.accounts where id = p_from and user_id = auth.uid();
  if not found then raise exception 'Source account not found.'; end if;
  select * into t from public.accounts where id = p_to and user_id = auth.uid();
  if not found then raise exception 'Destination account not found.'; end if;
  if f.balance < p_amount then raise exception 'Insufficient funds.'; end if;
  lbl := coalesce(nullif(trim(p_memo), ''), 'Transfer');
  update public.accounts set balance = balance - p_amount where id = f.id;
  update public.accounts set balance = balance + p_amount where id = t.id;
  insert into public.transactions (user_id, account_id, type, amount, description) values
    (auth.uid(), f.id, 'debit', p_amount, lbl || ' to ' || t.name),
    (auth.uid(), t.id, 'credit', p_amount, lbl || ' from ' || f.name);
  insert into public.notifications (user_id, title, body)
    values (auth.uid(), 'Transfer Completed', public.fmt_usd(p_amount) || ' moved from ' || f.name || ' to ' || t.name || '.');
end; $$;
