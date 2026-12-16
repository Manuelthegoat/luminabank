-- Server-side money movement, transaction PINs, and account provisioning.
-- Moves balance math off the browser into SECURITY DEFINER functions, and
-- locks down direct writes to accounts/transactions so clients can only
-- change balances through these audited functions. Idempotent.

create extension if not exists pgcrypto with schema extensions;

-- ---------- Transaction PIN (per user) ----------
alter table public.profiles add column if not exists pin_hash text;

create or replace function public.set_transaction_pin(p_pin text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if p_pin !~ '^\d{4}$' then raise exception 'PIN must be exactly 4 digits.'; end if;
  update public.profiles set pin_hash = crypt(p_pin, gen_salt('bf')) where id = auth.uid();
end; $$;

create or replace function public.has_transaction_pin()
returns boolean language sql security definer set search_path = public as $$
  select coalesce((select pin_hash is not null from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.verify_pin(p_pin text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare h text;
begin
  select pin_hash into h from public.profiles where id = auth.uid();
  if h is null then raise exception 'Set your transaction PIN in Settings first.'; end if;
  return crypt(p_pin, h) = h;
end; $$;

-- ---------- Account provisioning (server-generated numbers, zero balance) ----------
create or replace function public.gen_account_number()
returns text language plpgsql security definer set search_path = public as $$
declare n text;
begin
  loop
    n := lpad(((floor(random() * 9000000000))::bigint + 1000000000)::text, 10, '0');
    exit when not exists (select 1 from public.accounts where account_number = n);
  end loop;
  return n;
end; $$;

create or replace function public.provision_accounts(p_user uuid default auth.uid())
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_user is null then raise exception 'Not authenticated'; end if;
  if exists (select 1 from public.accounts where user_id = p_user) then return; end if;
  insert into public.accounts (user_id, name, type, account_number, balance) values
    (p_user, 'Checking', 'checking', public.gen_account_number(), 0),
    (p_user, 'Savings', 'savings', public.gen_account_number(), 0),
    (p_user, 'Loan', 'loan', public.gen_account_number(), 0);
end; $$;

-- Create profile AND zero-balance accounts when a new auth user is created.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  perform public.provision_accounts(new.id);
  return new;
end; $$;

-- ---------- Money movement ----------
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
end; $$;

create or replace function public.app_debit(p_account uuid, p_amount numeric, p_description text)
returns void language plpgsql security definer set search_path = public as $$
declare acct public.accounts;
begin
  select * into acct from public.accounts where id = p_account and user_id = auth.uid();
  if not found then raise exception 'Account not found.'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'Enter a valid amount.'; end if;
  if acct.balance < p_amount then raise exception 'Insufficient funds.'; end if;
  update public.accounts set balance = balance - p_amount where id = acct.id;
  insert into public.transactions (user_id, account_id, type, amount, description)
    values (auth.uid(), acct.id, 'debit', p_amount, coalesce(nullif(trim(p_description), ''), 'Payment'));
end; $$;

create or replace function public.app_pay(p_account uuid, p_amount numeric, p_description text, p_pin text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.verify_pin(p_pin) then raise exception 'Incorrect transaction PIN.'; end if;
  perform public.app_debit(p_account, p_amount, p_description);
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
end; $$;

create or replace function public.reset_my_data()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  delete from public.transactions where user_id = auth.uid();
  delete from public.accounts where user_id = auth.uid();
  perform public.provision_accounts(auth.uid());
end; $$;

-- ---------- Lock down direct client writes (reads still allowed) ----------
drop policy if exists "Accounts: owner can insert" on public.accounts;
drop policy if exists "Accounts: owner can update" on public.accounts;
drop policy if exists "Accounts: owner can delete" on public.accounts;
drop policy if exists "Transactions: owner can insert" on public.transactions;

-- ---------- Grants ----------
grant execute on function public.set_transaction_pin(text) to authenticated;
grant execute on function public.has_transaction_pin() to authenticated;
grant execute on function public.provision_accounts(uuid) to authenticated;
grant execute on function public.reset_my_data() to authenticated;
grant execute on function public.app_add_funds(uuid, numeric, text) to authenticated;
grant execute on function public.app_debit(uuid, numeric, text) to authenticated;
grant execute on function public.app_pay(uuid, numeric, text, text) to authenticated;
grant execute on function public.app_transfer(uuid, uuid, numeric, text, text) to authenticated;
