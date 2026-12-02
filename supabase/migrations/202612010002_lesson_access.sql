begin;
create or replace function public.can_read_lesson(lesson_key text, course_key text) returns boolean language sql stable security definer set search_path=public as $$
 select course_key is distinct from 'course-frontend-web-1' or lesson_key='lesson-frontend-1' or (auth.uid() is not null and now() >= timestamptz '2026-11-30 23:00:00+00' and now() < timestamptz '2026-12-31 23:00:00+00') or exists(select 1 from public.course_enrollments where user_id=auth.uid() and course_id=course_key and status='active');
$$;
do $$ declare p record; begin for p in select tablename,policyname from pg_policies where schemaname='public' and tablename in ('lessons','worksheets','vocabulary_items','courses') loop execute format('drop policy %I on public.%I',p.policyname,p.tablename);end loop;end $$;
create policy course_read on public.courses for select using(is_published=true);
create policy course_manage on public.courses for all to authenticated using(public.get_current_role()='admin') with check(public.get_current_role()='admin');
create policy lesson_read on public.lessons for select using(public.can_read_lesson(id,course_id));
create policy worksheet_read on public.worksheets for select using(exists(select 1 from public.lessons l where l.id=lesson_id and public.can_read_lesson(l.id,l.course_id)));
create policy vocabulary_read on public.vocabulary_items for select using(exists(select 1 from public.lessons l where l.id=lesson_id and public.can_read_lesson(l.id,l.course_id)));
create or replace function public.create_learner_profile() returns trigger language plpgsql security definer set search_path=public as $$ begin
 insert into public.profiles(id,email,display_name,role,approval_status) values(new.id,new.email,coalesce(new.raw_user_meta_data->>'display_name','Learner'),case when new.raw_user_meta_data->>'role'='parent' then 'parent' else 'student' end,'approved') on conflict(id) do nothing;return new;end $$;
drop trigger if exists create_learner_profile on auth.users;
create trigger create_learner_profile after insert on auth.users for each row execute function public.create_learner_profile();
do $$ declare p record; begin for p in select tablename,policyname from pg_policies where schemaname='public' and tablename in ('student_progress','learner_help_requests') loop execute format('drop policy %I on public.%I',p.policyname,p.tablename);end loop;end $$;
create policy progress_read on public.student_progress for select to authenticated using(student_id=auth.uid() or public.get_current_role() in ('teacher','admin'));
create policy progress_insert on public.student_progress for insert to authenticated with check(student_id=auth.uid());
create policy help_read on public.learner_help_requests for select to authenticated using(learner_id=auth.uid() or public.get_current_role() in ('teacher','admin'));
create policy help_insert on public.learner_help_requests for insert to authenticated with check(learner_id=auth.uid());
create policy help_update on public.learner_help_requests for update to authenticated using(public.get_current_role() in ('teacher','admin')) with check(public.get_current_role() in ('teacher','admin'));
commit;
