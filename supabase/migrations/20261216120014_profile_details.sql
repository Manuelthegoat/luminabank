-- Account-settings profile fields (personal details + optional co-account holder). Idempotent.

alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists country text;
alter table public.profiles add column if not exists account_type text not null default 'Personal Account';
alter table public.profiles add column if not exists co_name text;
alter table public.profiles add column if not exists co_relationship text;
alter table public.profiles add column if not exists co_email text;
alter table public.profiles add column if not exists co_phone text;
