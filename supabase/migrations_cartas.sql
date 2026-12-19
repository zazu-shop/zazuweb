-- Ruta: C:\Users\TIP\Documents\zazuweb\supabase\migrations_cartas.sql
-- =========================================================
-- Taller de Cartas: mazos de personaje guardados por cuenta
-- Pegar completo en Supabase > SQL Editor y ejecutar una vez.
-- =========================================================

-- 1. Tabla de mazos (un personaje de D&D = un mazo)
create table if not exists mazos_dnd (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre      text not null default 'Personaje',
  datos       jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists mazos_dnd_user_idx on mazos_dnd (user_id);

alter table mazos_dnd enable row level security;

-- Cada usuario solo ve, crea, edita y borra SUS mazos
drop policy if exists "Mazos: leer los propios" on mazos_dnd;
create policy "Mazos: leer los propios" on mazos_dnd
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Mazos: crear los propios" on mazos_dnd;
create policy "Mazos: crear los propios" on mazos_dnd
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "Mazos: editar los propios" on mazos_dnd;
create policy "Mazos: editar los propios" on mazos_dnd
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Mazos: borrar los propios" on mazos_dnd;
create policy "Mazos: borrar los propios" on mazos_dnd
  for delete to authenticated using (user_id = auth.uid());

-- 2. Bucket para el arte de las cartas (lectura pública, escritura solo en tu carpeta)
insert into storage.buckets (id, name, public)
values ('cartas', 'cartas', true)
on conflict (id) do nothing;

drop policy if exists "Cartas: subir en mi carpeta" on storage.objects;
create policy "Cartas: subir en mi carpeta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'cartas' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Cartas: editar en mi carpeta" on storage.objects;
create policy "Cartas: editar en mi carpeta" on storage.objects
  for update to authenticated
  using (bucket_id = 'cartas' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Cartas: borrar en mi carpeta" on storage.objects;
create policy "Cartas: borrar en mi carpeta" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cartas' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Cartas: listar mi carpeta" on storage.objects;
create policy "Cartas: listar mi carpeta" on storage.objects
  for select to authenticated
  using (bucket_id = 'cartas' and (storage.foldername(name))[1] = auth.uid()::text);
