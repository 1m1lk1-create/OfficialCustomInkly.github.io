-- Галерея Inkly для Астры
-- Выполнить один раз в Supabase → SQL Editor → Run.
-- Каждый пользователь видит и изменяет только собственные записи.

create table if not exists public.inkly_gallery (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Без названия',
  image_url text not null,
  source_url text,
  created_at timestamptz not null default now(),
  constraint inkly_gallery_image_https check (image_url ~ '^https://'),
  constraint inkly_gallery_source_https check (source_url is null or source_url ~ '^https://')
);

create index if not exists inkly_gallery_author_created_idx
  on public.inkly_gallery (author_id, created_at desc);

alter table public.inkly_gallery enable row level security;

drop policy if exists inkly_gallery_select_own on public.inkly_gallery;
create policy inkly_gallery_select_own
  on public.inkly_gallery for select to authenticated
  using (author_id = auth.uid());

drop policy if exists inkly_gallery_insert_own on public.inkly_gallery;
create policy inkly_gallery_insert_own
  on public.inkly_gallery for insert to authenticated
  with check (author_id = auth.uid());

drop policy if exists inkly_gallery_delete_own on public.inkly_gallery;
create policy inkly_gallery_delete_own
  on public.inkly_gallery for delete to authenticated
  using (author_id = auth.uid());

grant select, insert, delete on public.inkly_gallery to authenticated;
