alter table public.curricula
  add column if not exists slug text,
  add column if not exists level text not null default 'beginner',
  add column if not exists semester text;

alter table public.curriculum_books add column if not exists position integer;
with ranked_curriculum_books as (
  select ctid, row_number() over (partition by curriculum_id order by book_id) as position
  from public.curriculum_books
)
update public.curriculum_books cb
set position = ranked_curriculum_books.position
from ranked_curriculum_books
where cb.ctid = ranked_curriculum_books.ctid and cb.position is null;
alter table public.curriculum_books
  alter column position set default 1,
  alter column position set not null;
create unique index if not exists curriculum_books_position_idx
  on public.curriculum_books (curriculum_id, position);

update public.curricula
set slug = coalesce(
  nullif(trim(both '-' from regexp_replace(lower(title), '[^a-z0-9]+', '-', 'g')), ''),
  'curriculum'
) || '-' || left(id::text, 8)
where slug is null or trim(slug) = '';

alter table public.curricula alter column slug set not null;
create unique index if not exists curricula_slug_idx on public.curricula (slug);
alter table public.curricula drop constraint if exists curricula_level_check;
alter table public.curricula add constraint curricula_level_check
  check (level in ('beginner', 'intermediate', 'advanced'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'partnership-docs',
  'partnership-docs',
  false,
  5242880,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Applicants upload private partnership docs" on storage.objects;
create policy "Applicants upload private partnership docs"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'partnership-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Applicants and partnership staff read docs" on storage.objects;
create policy "Applicants and partnership staff read docs"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'partnership-docs'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.has_any_role(array['partnership_admin', 'super_admin']::public.app_role[])
    )
  );
drop policy if exists "Applicants delete own private docs" on storage.objects;
create policy "Applicants delete own private docs"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'partnership-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
