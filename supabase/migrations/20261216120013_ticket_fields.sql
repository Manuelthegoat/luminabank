-- Category and priority for support tickets. Idempotent.

alter table public.support_tickets add column if not exists category text not null default 'General Inquiry';
alter table public.support_tickets add column if not exists priority text not null default 'Medium';
