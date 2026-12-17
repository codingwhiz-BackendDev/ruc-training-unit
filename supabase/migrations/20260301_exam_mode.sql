-- Exam mode for the RUC Training Department portal.

begin;

create table if not exists public.exam_settings (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Training Department Examination',
  is_enabled boolean not null default false,
  max_score numeric(5,2) not null default 100,
  pass_mark numeric(5,2) not null default 50,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now()),
  constraint exam_settings_score_range check (max_score > 0 and pass_mark >= 0 and pass_mark <= max_score)
);

create table if not exists public.exam_scores (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exam_settings(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  score numeric(5,2) not null,
  remarks text,
  graded_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (exam_id, student_id),
  constraint exam_scores_non_negative check (score >= 0)
);

create index if not exists exam_scores_class_idx on public.exam_scores(class_id);
create index if not exists exam_scores_student_idx on public.exam_scores(student_id);

insert into public.exam_settings (title)
select 'Training Department Examination'
where not exists (select 1 from public.exam_settings);

alter table public.exam_settings enable row level security;
alter table public.exam_scores enable row level security;

grant select on public.exam_settings to authenticated;
grant update (title, is_enabled, max_score, pass_mark, updated_by, updated_at)
  on public.exam_settings to authenticated;
grant select, insert, update on public.exam_scores to authenticated;

drop policy if exists "Authenticated users can view exam settings" on public.exam_settings;
create policy "Authenticated users can view exam settings"
  on public.exam_settings for select to authenticated using (true);

drop policy if exists "Admins manage exam settings" on public.exam_settings;
create policy "Admins manage exam settings"
  on public.exam_settings for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins view all exam scores" on public.exam_scores;
create policy "Admins view all exam scores"
  on public.exam_scores for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Teachers view assigned class scores" on public.exam_scores;
create policy "Teachers view assigned class scores"
  on public.exam_scores for select to authenticated
  using (exists (
    select 1 from public.classes c
    where c.id = exam_scores.class_id
      and (c.head_teacher_id = auth.uid() or c.assistant_teacher_id = auth.uid())
  ));

drop policy if exists "Students view own exam score" on public.exam_scores;
create policy "Students view own exam score"
  on public.exam_scores for select to authenticated
  using (student_id = auth.uid());

drop policy if exists "Teachers enter assigned class scores" on public.exam_scores;
create policy "Teachers enter assigned class scores"
  on public.exam_scores for insert to authenticated
  with check (
    graded_by = auth.uid()
    and exists (
      select 1 from public.classes c
      where c.id = exam_scores.class_id
        and (c.head_teacher_id = auth.uid() or c.assistant_teacher_id = auth.uid())
    )
    and exists (
      select 1 from public.enrollments e
      where e.student_id = exam_scores.student_id
        and e.class_id = exam_scores.class_id
        and e.status = 'allocated'
    )
    and exists (
      select 1 from public.exam_settings e
      where e.id = exam_scores.exam_id and e.is_enabled = true
    )
  );

drop policy if exists "Teachers update assigned class scores" on public.exam_scores;
create policy "Teachers update assigned class scores"
  on public.exam_scores for update to authenticated
  using (exists (
    select 1 from public.classes c
    where c.id = exam_scores.class_id
      and (c.head_teacher_id = auth.uid() or c.assistant_teacher_id = auth.uid())
  ))
  with check (
    graded_by = auth.uid()
    and exists (
      select 1 from public.classes c
      where c.id = exam_scores.class_id
        and (c.head_teacher_id = auth.uid() or c.assistant_teacher_id = auth.uid())
    )
    and exists (
      select 1 from public.enrollments e
      where e.student_id = exam_scores.student_id
        and e.class_id = exam_scores.class_id
        and e.status = 'allocated'
    )
    and exists (
      select 1 from public.exam_settings e
      where e.id = exam_scores.exam_id and e.is_enabled = true
    )
  );

commit;
