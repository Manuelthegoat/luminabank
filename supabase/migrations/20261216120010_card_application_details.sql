-- Store the details collected on the Apply for Virtual Card page. Idempotent.

alter table public.card_applications add column if not exists tier text not null default 'Standard';
alter table public.card_applications add column if not exists brand text not null default 'Visa';
alter table public.card_applications add column if not exists cardholder text;
alter table public.card_applications add column if not exists fee numeric(10, 2) not null default 0;
alter table public.card_applications add column if not exists billing_street text;
alter table public.card_applications add column if not exists city text;
alter table public.card_applications add column if not exists country text;
alter table public.card_applications add column if not exists postal text;
