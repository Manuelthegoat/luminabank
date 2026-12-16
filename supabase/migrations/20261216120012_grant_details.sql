-- Extra fields for the Individual and Corporate grant application forms. Idempotent.

alter table public.grant_applications add column if not exists kind text not null default 'individual';
alter table public.grant_applications add column if not exists email text;
alter table public.grant_applications add column if not exists funding_types text;
alter table public.grant_applications add column if not exists legal_name text;
alter table public.grant_applications add column if not exists tax_id text;
alter table public.grant_applications add column if not exists org_type text;
