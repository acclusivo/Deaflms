begin;
create table public.learner_activity (
 user_id uuid not null references auth.users(id) on delete cascade,
 lesson_id text not null check(lesson_id ~ '^lesson-frontend-[1-7]$'),
 kind text not null check(kind in ('started','completed')),
 activity_day date not null default ((now() at time zone 'Africa/Lagos')::date),
 recorded_at timestamptz not null default now(),
 primary key(user_id,lesson_id,kind,activity_day)
);
alter table public.learner_activity enable row level security;
create policy activity_admin_read on public.learner_activity for select to authenticated using(public.get_current_role()='admin');
create index activity_date_idx on public.learner_activity(activity_day,user_id);
create function public.record_learner_activity(lesson_key text,event_kind text) returns void language plpgsql security definer set search_path=public as $$ begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role in ('student','parent') and approval_status='approved') then raise exception 'Learner authentication required';end if;
 if lesson_key !~ '^lesson-frontend-[1-7]$' or event_kind not in ('started','completed') then raise exception 'Invalid event';end if;
 if not public.can_read_lesson(lesson_key,'course-frontend-web-1') then raise exception 'Access required';end if;
 if event_kind='completed' and not exists(select 1 from public.learner_activity where user_id=auth.uid() and lesson_id=lesson_key and kind='started') then raise exception 'Start the lesson first';end if;
 insert into public.learner_activity(user_id,lesson_id,kind) values(auth.uid(),lesson_key,event_kind) on conflict do nothing;
end $$;
revoke all on function public.record_learner_activity(text,text) from public,anon;
grant execute on function public.record_learner_activity(text,text) to authenticated;
create table public.learner_feedback(
 user_id uuid not null references auth.users(id) on delete cascade,
 milestone text not null check(milestone in ('intro','module')),
 registration smallint not null check(registration between 1 and 5),
 navigation smallint not null check(navigation between 1 and 5),
 sign_understanding smallint not null check(sign_understanding between 1 and 5),
 comprehension smallint not null check(comprehension between 1 and 5),
 visual_quality smallint not null check(visual_quality between 1 and 5),
 satisfaction smallint not null check(satisfaction between 1 and 5),
 created_at timestamptz not null default now(),primary key(user_id,milestone)
);
alter table public.learner_feedback enable row level security;
create policy feedback_read on public.learner_feedback for select to authenticated using(user_id=auth.uid() or public.get_current_role()='admin');
create policy feedback_insert on public.learner_feedback for insert to authenticated with check(user_id=auth.uid() and exists(select 1 from public.profiles where id=auth.uid() and role in ('student','parent')) and ((milestone='intro' and exists(select 1 from public.learner_activity where user_id=auth.uid() and kind='completed' and lesson_id='lesson-frontend-1')) or (milestone='module' and (select count(distinct lesson_id) from public.learner_activity where user_id=auth.uid() and kind='completed')=7)));
create function public.feedback_server_timestamp() returns trigger language plpgsql set search_path=public as $ begin new.created_at=now();return new;end $;
create trigger feedback_server_timestamp before insert on public.learner_feedback for each row execute function public.feedback_server_timestamp();
create function public.traction_report(from_day date,to_day date) returns jsonb language plpgsql security definer set search_path=public as $$ declare report jsonb; begin
 if public.get_current_role() is distinct from 'admin' then raise exception 'Forbidden';end if;
 if from_day is null or to_day is null or to_day<from_day or to_day-from_day>366 then raise exception 'Invalid date range';end if;
 with events as(select * from public.learner_activity where activity_day between from_day and to_day),
 learners as(select id from public.profiles where role in ('student','parent')),
 completions as(select user_id,lesson_id,min(recorded_at) as completed_at from public.learner_activity where kind='completed' group by user_id,lesson_id),
 modules as(select user_id,max(completed_at) as completed_at from completions group by user_id having count(*)=7),
 revenue as(select * from public.payments where status='confirmed' and reviewed_at is not null and (reviewed_at at time zone 'Africa/Lagos')::date between from_day and to_day and course_id='course-frontend-web-1' and method='manual_bank_transfer' and reviewed_by is not null)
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
 'feedback_responses',(select count(*) from public.learner_feedback where (created_at at time zone 'Africa/Lagos')::date between from_day and to_day),
 'satisfaction_average',(select case when count(*)>=5 then round(avg(satisfaction),2) else null end from public.learner_feedback where (created_at at time zone 'Africa/Lagos')::date between from_day and to_day),
 'daily_activity',(select coalesce(jsonb_agg(x order by day),'[]'::jsonb) from (select activity_day as day,count(distinct user_id) as active_learners from events group by activity_day) x),
 'daily_signups',(select coalesce(jsonb_agg(x order by day),'[]'::jsonb) from (select (u.email_confirmed_at at time zone 'Africa/Lagos')::date as day,count(*) as verified_signups from auth.users u join learners l on l.id=u.id where u.email_confirmed_at is not null and (u.email_confirmed_at at time zone 'Africa/Lagos')::date between from_day and to_day group by 1) x)
 ) into report;return report;end $$;
revoke all on function public.traction_report(date,date) from public,anon;
grant execute on function public.traction_report(date,date) to authenticated;
commit;
