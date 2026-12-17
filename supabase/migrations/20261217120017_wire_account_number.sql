-- One bank destination account number, editable by admins and readable by signed-in customers.
create table if not exists public.payment_settings (
  setting_key text primary key,
  setting_value text not null default ''
);

alter table public.payment_settings enable row level security;

insert into public.payment_settings (setting_key, setting_value)
values ('wire_account_number', '')
on conflict (setting_key) do nothing;

create or replace function public.get_wire_account_number()
returns text
language plpgsql
security definer
stable
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required.'; end if;
  return coalesce((select setting_value from public.payment_settings where setting_key = 'wire_account_number'), '');
end;
$$;
grant execute on function public.get_wire_account_number() to authenticated;

create or replace function public.admin_set_wire_account_number(p_account_number text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Admin access required.'; end if;
  if length(trim(coalesce(p_account_number, ''))) = 0 or length(trim(p_account_number)) > 64 then
    raise exception 'Enter a wire account number up to 64 characters.';
  end if;
  update public.payment_settings
    set setting_value = trim(p_account_number)
    where setting_key = 'wire_account_number';
end;
$$;
grant execute on function public.admin_set_wire_account_number(text) to authenticated;
