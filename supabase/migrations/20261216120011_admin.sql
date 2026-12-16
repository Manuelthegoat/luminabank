-- Admin review & approval. An admin (profiles.is_admin = true) can list and act
-- on every user's pending applications through SECURITY DEFINER RPCs that check
-- is_admin() first. Nothing here widens table RLS for ordinary users. Idempotent.

alter table public.profiles add column if not exists is_admin boolean not null default false;

-- Allow loans to be declined.
alter table public.loans drop constraint if exists loans_status_check;
alter table public.loans add constraint loans_status_check
  check (status in ('Pending', 'Active', 'Paid', 'Declined'));

create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;
grant execute on function public.is_admin() to authenticated;

-- Credit an arbitrary user's primary account (admin disbursement helper).
create or replace function public.admin_credit(p_user uuid, p_amount numeric, p_desc text)
returns void language plpgsql security definer set search_path = public as $$
declare acct uuid;
begin
  select id into acct from public.accounts where user_id = p_user
    order by (type = 'checking') desc, created_at asc limit 1;
  if acct is null then raise exception 'Recipient has no account to credit.'; end if;
  update public.accounts set balance = balance + p_amount where id = acct;
  insert into public.transactions (user_id, account_id, type, amount, description)
    values (p_user, acct, 'credit', p_amount, p_desc);
end; $$;

-- ---------- Listings ----------
create or replace function public.admin_list_card_apps()
returns table (id uuid, user_id uuid, applicant text, tier text, brand text,
  cardholder text, fee numeric, city text, country text, status text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admin access required.'; end if;
  return query
    select c.id, c.user_id, coalesce(p.full_name, 'Customer'), c.tier, c.brand,
           c.cardholder, c.fee, c.city, c.country, c.status, c.created_at
    from public.card_applications c
    left join public.profiles p on p.id = c.user_id
    order by (c.status = 'Pending') desc, c.created_at desc;
end; $$;
grant execute on function public.admin_list_card_apps() to authenticated;

create or replace function public.admin_list_loans()
returns table (id uuid, user_id uuid, applicant text, ref text, type text,
  amount numeric, apr numeric, months int, monthly numeric, status text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admin access required.'; end if;
  return query
    select l.id, l.user_id, coalesce(p.full_name, 'Customer'), l.ref, l.type,
           l.amount, l.apr, l.months, l.monthly, l.status, l.created_at
    from public.loans l
    left join public.profiles p on p.id = l.user_id
    order by (l.status = 'Pending') desc, l.created_at desc;
end; $$;
grant execute on function public.admin_list_loans() to authenticated;

create or replace function public.admin_list_grants()
returns table (id uuid, user_id uuid, applicant text, ref text, category text,
  amount numeric, purpose text, status text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admin access required.'; end if;
  return query
    select g.id, g.user_id, g.applicant, g.ref, g.category, g.amount, g.purpose, g.status, g.created_at
    from public.grant_applications g
    order by (g.status = 'Pending') desc, g.created_at desc;
end; $$;
grant execute on function public.admin_list_grants() to authenticated;

-- ---------- Actions ----------
create or replace function public.admin_set_card_app_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare rec public.card_applications;
begin
  if not public.is_admin() then raise exception 'Admin access required.'; end if;
  if p_status not in ('Approved', 'Declined') then raise exception 'Invalid status.'; end if;
  update public.card_applications set status = p_status where id = p_id returning * into rec;
  if not found then raise exception 'Application not found.'; end if;
  insert into public.notifications (user_id, title, body)
    values (rec.user_id,
      case when p_status = 'Approved' then 'Card Application Approved' else 'Card Application Declined' end,
      'Your ' || rec.tier || ' ' || rec.brand || ' card application was ' || lower(p_status) || '.');
end; $$;
grant execute on function public.admin_set_card_app_status(uuid, text) to authenticated;

create or replace function public.admin_set_loan_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare rec public.loans;
begin
  if not public.is_admin() then raise exception 'Admin access required.'; end if;
  if p_status not in ('Active', 'Declined') then raise exception 'Invalid status.'; end if;
  select * into rec from public.loans where id = p_id;
  if not found then raise exception 'Loan not found.'; end if;
  if rec.status <> 'Pending' then raise exception 'This loan has already been reviewed.'; end if;
  update public.loans set status = p_status where id = p_id;
  if p_status = 'Active' then
    perform public.admin_credit(rec.user_id, rec.amount, 'Loan disbursement ' || rec.ref);
    insert into public.notifications (user_id, title, body)
      values (rec.user_id, 'Loan Approved',
        public.fmt_usd(rec.amount) || ' disbursed to your account (' || rec.ref || ').');
  else
    insert into public.notifications (user_id, title, body)
      values (rec.user_id, 'Loan Declined', 'Your loan application ' || rec.ref || ' was declined.');
  end if;
end; $$;
grant execute on function public.admin_set_loan_status(uuid, text) to authenticated;

create or replace function public.admin_set_grant_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare rec public.grant_applications;
begin
  if not public.is_admin() then raise exception 'Admin access required.'; end if;
  if p_status not in ('Approved', 'Declined') then raise exception 'Invalid status.'; end if;
  select * into rec from public.grant_applications where id = p_id;
  if not found then raise exception 'Grant application not found.'; end if;
  if rec.status <> 'Pending' then raise exception 'This application has already been reviewed.'; end if;
  update public.grant_applications set status = p_status where id = p_id;
  if p_status = 'Approved' then
    perform public.admin_credit(rec.user_id, rec.amount, 'Grant disbursement ' || rec.ref);
    insert into public.notifications (user_id, title, body)
      values (rec.user_id, 'Grant Approved',
        public.fmt_usd(rec.amount) || ' disbursed to your account (' || rec.ref || ').');
  else
    insert into public.notifications (user_id, title, body)
      values (rec.user_id, 'Grant Declined', 'Your grant application ' || rec.ref || ' was declined.');
  end if;
end; $$;
grant execute on function public.admin_set_grant_status(uuid, text) to authenticated;
