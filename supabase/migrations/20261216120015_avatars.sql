-- Avatar uploads: a public-read 'avatars' storage bucket where each user may
-- write only their own folder (<uid>/...), plus profiles.avatar_url. Idempotent.

alter table public.profiles add column if not exists avatar_url text;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Avatars: public read" on storage.objects;
create policy "Avatars: public read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Avatars: user upload" on storage.objects;
create policy "Avatars: user upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Avatars: user update" on storage.objects;
create policy "Avatars: user update"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Avatars: user delete" on storage.objects;
create policy "Avatars: user delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
