-- Preserve accounts, payments, Sanity documents and Mux assets.
begin;
create table public.traction_exclusions (
 user_id uuid primary key references auth.users(id) on delete cascade,
 reason text not null,
 created_at timestamptz not null default now()
);
alter table public.traction_exclusions enable row level security;
revoke all on public.traction_exclusions from anon, authenticated;
grant select on public.traction_exclusions to authenticated;
create policy exclusions_admin_read on public.traction_exclusions for select to authenticated using(public.get_current_role()='admin');
insert into public.traction_exclusions(user_id,reason)
select id,'Explicitly labelled test account; excluded from investor metrics'
from public.profiles where display_name ~* '^test[[:space:]]' on conflict do nothing;
update public.courses set lessons_count=7, modules_count=1 where id='course-frontend-web-1';
update public.courses set is_published=false where id in
 ('course-reading-storybook-1','course-everyday-signs-1','course-digital-literacy-1');
create or replace function public.traction_report(from_day date,to_day date) returns jsonb language plpgsql security definer set search_path=public as $$ declare report jsonb; begin
 if public.get_current_role() is distinct from 'admin' then raise exception 'Forbidden';end if;
 if from_day is null or to_day is null or to_day<from_day or to_day-from_day>366 then raise exception 'Invalid date range';end if;
 with events as(select * from public.learner_activity where activity_day between from_day and to_day and user_id not in (select user_id from public.traction_exclusions)),
 learners as(select id from public.profiles where role in ('student','parent') and id not in (select user_id from public.traction_exclusions)),
 completions as(select user_id,lesson_id,min(recorded_at) as completed_at from public.learner_activity where kind='completed' and user_id not in (select user_id from public.traction_exclusions) group by user_id,lesson_id),
 modules as(select user_id,max(completed_at) as completed_at from completions group by user_id having count(*)=7),
 revenue as(select * from public.payments where user_id not in (select user_id from public.traction_exclusions) and status='confirmed' and reviewed_at is not null and (reviewed_at at time zone 'Africa/Lagos')::date between from_day and to_day and course_id='course-frontend-web-1' and method='manual_bank_transfer' and reviewed_by is not null)
 select jsonb_build_object(
 'verified_signups',(select count(*) from auth.users u join learners l on l.id=u.id where u.email_confirmed_at is not null and (u.email_confirmed_at at time zone 'Africa/Lagos')::date between from_day and to_day),
 'active_learners',(select count(distinct user_id) from events),
 'lesson_starters',(select count(distinct user_id) from events where kind='started'),
 'returning_learners',(select count(*) from (select user_id from events group by user_id having count(distinct activity_day)>=2) r),
 'intro_completers',(select count(*) from completions where lesson_id='lesson-frontend-1' and (completed_at at time zone 'Africa/Lagos')::date between from_day and to_day),
 'module_completers',(select count(*) from modules where (completed_at at time zone 'Africa/Lagos')::date between from_day and to_day),
 'lesson_completions',(select count(*) from completions where (completed_at at time zone 'Africa/Lagos')::date between from_day and to_day),
 'verified_payments',(select count(*) from revenue),
 'paying_learners',(select count(distinct user_id) from revenue),
 'collected_one_time_ngn',(select coalesce(sum(amount_ngn),0) from revenue),
 'feedback_responses',(select count(*) from public.learner_feedback where user_id not in (select user_id from public.traction_exclusions) and (created_at at time zone 'Africa/Lagos')::date between from_day and to_day),
 'satisfaction_average',(select case when count(*)>=5 then round(avg(satisfaction),2) else null end from public.learner_feedback where user_id not in (select user_id from public.traction_exclusions) and (created_at at time zone 'Africa/Lagos')::date between from_day and to_day),
 'daily_activity',(select coalesce(jsonb_agg(x order by day),'[]'::jsonb) from (select activity_day as day,count(distinct user_id) as active_learners from events group by activity_day) x),
 'daily_signups',(select coalesce(jsonb_agg(x order by day),'[]'::jsonb) from (select (u.email_confirmed_at at time zone 'Africa/Lagos')::date as day,count(*) as verified_signups from auth.users u join learners l on l.id=u.id where u.email_confirmed_at is not null and (u.email_confirmed_at at time zone 'Africa/Lagos')::date between from_day and to_day group by 1) x)
 ) into report;return report;end $$;
commit;
