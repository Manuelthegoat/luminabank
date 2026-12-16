-- Internal transfer to ANY CityBankGo account by its account number, with a
-- recipient-name lookup for confirmation. Closed-loop internal ledger only.
-- Idempotent.

-- Look up the holder name for an account number so the sender can confirm the
-- payee before sending. Returns no row if the number is unknown. SECURITY
-- DEFINER so it can read across users, but it exposes ONLY the account label
-- and holder name — never balances, ids or any other account.
create or replace function public.lookup_account(p_number text)
returns table (account_label text, holder_name text)
language plpgsql security definer set search_path = public as $$
begin
  return query
  select a.name, coalesce(p.full_name, 'CityBankGo Customer')
  from public.accounts a
  left join public.profiles p on p.id = a.user_id
  where a.account_number = regexp_replace(coalesce(p_number, ''), '\s', '', 'g')
  limit 1;
end; $$;

grant execute on function public.lookup_account(text) to authenticated;

-- Move money from one of the caller's accounts to any account identified by its
-- account number. Verifies the PIN, ownership of the source, funds, and that the
-- destination exists; writes a transaction row for both sides and notifies both.
create or replace function public.app_transfer_to_number(
  p_from uuid, p_to_number text, p_amount numeric, p_memo text, p_pin text)
returns void language plpgsql security definer set search_path = public as $$
declare
  f public.accounts;
  d public.accounts;
  num text := regexp_replace(coalesce(p_to_number, ''), '\s', '', 'g');
  lbl text := coalesce(nullif(trim(p_memo), ''), 'Transfer');
  sender_name text;
  recv_name text;
begin
  if not public.verify_pin(p_pin) then raise exception 'Incorrect transaction PIN.'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'Enter a valid amount.'; end if;

  select * into f from public.accounts where id = p_from and user_id = auth.uid();
  if not found then raise exception 'Source account not found.'; end if;

  select * into d from public.accounts where account_number = num limit 1;
  if not found then raise exception 'Recipient account number not found.'; end if;
  if d.id = f.id then raise exception 'Choose a different destination account.'; end if;
  if f.balance < p_amount then raise exception 'Insufficient funds.'; end if;

  select full_name into sender_name from public.profiles where id = auth.uid();
  select full_name into recv_name from public.profiles where id = d.user_id;
  sender_name := coalesce(sender_name, 'a CityBankGo customer');
  recv_name := coalesce(recv_name, 'CityBankGo Customer');

  update public.accounts set balance = balance - p_amount where id = f.id;
  update public.accounts set balance = balance + p_amount where id = d.id;

  insert into public.transactions (user_id, account_id, type, amount, description)
    values (auth.uid(), f.id, 'debit', p_amount, lbl || ' to ' || recv_name || ' (acct ••' || right(num, 4) || ')');
  insert into public.transactions (user_id, account_id, type, amount, description)
    values (d.user_id, d.id, 'credit', p_amount, lbl || ' from ' || sender_name);

  insert into public.notifications (user_id, title, body)
    values (auth.uid(), 'Transfer Sent',
      public.fmt_usd(p_amount) || ' sent to ' || recv_name || ' (acct ••' || right(num, 4) || ').');
  insert into public.notifications (user_id, title, body)
    values (d.user_id, 'Money Received',
      public.fmt_usd(p_amount) || ' received from ' || sender_name || '.');
end; $$;

grant execute on function public.app_transfer_to_number(uuid, text, numeric, text, text) to authenticated;
