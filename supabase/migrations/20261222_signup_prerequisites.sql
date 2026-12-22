-- Store prerequisite certificate paths privately for student enrollments.
begin;

alter table public.enrollments
  add column if not exists prerequisite_certificates jsonb not null default '{}'::jsonb
  check (jsonb_typeof(prerequisite_certificates) = 'object');

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'training-certificates',
  'training-certificates',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

commit;
