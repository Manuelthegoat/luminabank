-- Customer-visible payment instructions for each funding method.
create table if not exists public.payment_methods (
  method text primary key check (method in ('Pay with Wire', 'USDT', 'Ethereum', 'Bitcoin')),
  address text not null default '',
  qr_path text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.payment_methods enable row level security;

insert into public.payment_methods (method, address, qr_path)
values
  ('Pay with Wire', coalesce((select setting_value from public.payment_settings where setting_key = 'wire_account_number'), ''), ''),
  ('USDT', '', ''), ('Ethereum', '', ''), ('Bitcoin', '', '')
on conflict (method) do nothing;

create or replace function public.get_payment_methods()
returns table (method text, address text, qr_path text)
language plpgsql security definer stable set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Authentication required.'; end if;
  return query select p.method, p.address, p.qr_path from public.payment_methods p order by
    case p.method when 'Pay with Wire' then 1 when 'USDT' then 2 when 'Ethereum' then 3 else 4 end;
end;
$$;
grant execute on function public.get_payment_methods() to authenticated;

create or replace function public.admin_set_payment_method(p_method text, p_address text, p_qr_path text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admin access required.'; end if;
  if p_method not in ('Pay with Wire', 'USDT', 'Ethereum', 'Bitcoin') then raise exception 'Invalid payment method.'; end if;
  if length(trim(coalesce(p_address, ''))) = 0 or length(trim(p_address)) > 256 then
    raise exception 'Enter a payment address up to 256 characters.';
  end if;
  if length(coalesce(p_qr_path, '')) > 300 then raise exception 'Invalid QR image path.'; end if;
  update public.payment_methods
    set address = trim(p_address), qr_path = coalesce(p_qr_path, ''), updated_at = now()
    where method = p_method;
end;
$$;
grant execute on function public.admin_set_payment_method(text, text, text) to authenticated;

-- QR codes are public to signed-in customers; only admins may upload or replace them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-method-qr', 'payment-method-qr', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp'];

drop policy if exists "Payment method QR: admins can upload" on storage.objects;
create policy "Payment method QR: admins can upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'payment-method-qr' and public.is_admin());
drop policy if exists "Payment method QR: admins can update" on storage.objects;
create policy "Payment method QR: admins can update" on storage.objects
  for update to authenticated using (bucket_id = 'payment-method-qr' and public.is_admin())
  with check (bucket_id = 'payment-method-qr' and public.is_admin());
drop policy if exists "Payment method QR: admins can delete" on storage.objects;
create policy "Payment method QR: admins can delete" on storage.objects
  for delete to authenticated using (bucket_id = 'payment-method-qr' and public.is_admin());

-- Wire deposits now use the same proof submission review flow as crypto deposits.
alter table public.deposit_requests drop constraint if exists deposit_requests_payment_method_check;
alter table public.deposit_requests add constraint deposit_requests_payment_method_check
  check (payment_method in ('Pay with Wire', 'USDT', 'Ethereum', 'Bitcoin'));
