create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  game_title text not null,
  platform text not null,
  genre text not null,
  rating numeric(3,1) not null check (rating >= 0 and rating <= 10),
  review_type text not null default 'Análisis'
    check (review_type in ('Análisis', 'Primeras horas', 'Guía', 'Opinión')),
  likes integer not null default 0 check (likes >= 0),
  summary text not null,
  content text not null,
  cover_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reviews
  add column if not exists review_type text not null default 'Análisis',
  add column if not exists likes integer not null default 0;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'reviews_review_type_check'
      and conrelid = 'public.reviews'::regclass
  ) then
    alter table public.reviews add constraint reviews_review_type_check
      check (review_type in ('Análisis', 'Primeras horas', 'Guía', 'Opinión'));
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'reviews_likes_check'
      and conrelid = 'public.reviews'::regclass
  ) then
    alter table public.reviews add constraint reviews_likes_check check (likes >= 0);
  end if;
end $$;

-- Trigger para actualizar updated_at automáticamente
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_reviews_updated_at on public.reviews;
create trigger set_reviews_updated_at
before update on public.reviews
for each row execute function public.handle_updated_at();

-- Habilitar RLS y políticas abiertas para desarrollo/demo de la PEC
alter table public.reviews enable row level security;

drop policy if exists "Permitir lectura publica de reviews" on public.reviews;
drop policy if exists "Permitir insercion de reviews" on public.reviews;
drop policy if exists "Permitir actualizacion de reviews" on public.reviews;
drop policy if exists "Permitir borrado de reviews" on public.reviews;

create policy "Permitir lectura publica de reviews"
  on public.reviews for select using (true);

create policy "Permitir insercion de reviews"
  on public.reviews for insert with check (true);

create policy "Permitir actualizacion de reviews"
  on public.reviews for update using (true);

create policy "Permitir borrado de reviews"
  on public.reviews for delete using (true);

grant select, insert, update, delete on public.reviews to anon;

create or replace function public.increment_review_likes(review_id uuid)
returns setof public.reviews
language sql
security invoker
as $$
  update public.reviews
  set likes = likes + 1
  where id = review_id
  returning *;
$$;

grant execute on function public.increment_review_likes(uuid) to anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-covers', 'review-covers', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read review covers') then
    create policy "Public read review covers" on storage.objects
      for select using (bucket_id = 'review-covers');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Anonymous upload review covers') then
    create policy "Anonymous upload review covers" on storage.objects
      for insert to anon with check (bucket_id = 'review-covers');
  end if;
end $$;
