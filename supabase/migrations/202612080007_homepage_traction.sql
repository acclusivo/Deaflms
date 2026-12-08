-- Public homepage totals only. No identities, filters, payments or feedback text.
-- Uses completed Lagos days so repeated requests do not reveal individual live events.
begin;
create or replace function public.homepage_traction() returns jsonb
language sql stable security definer set search_path = '' as $$
 with bounds as (
   select timestamptz '2026-11-30 23:00:00+00' as starts,
     (date_trunc('day', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos') as ends
 ), eligible as (
   select u.id from auth.users u
   join public.profiles p on p.id=u.id cross join bounds b
   where p.role in ('student','parent') and p.approval_status='approved'
     and u.email_confirmed_at>=b.starts and u.email_confirmed_at<b.ends
     and not exists(select 1 from public.traction_exclusions x where x.user_id=u.id)
 ), events as (
   select a.user_id,a.lesson_id,a.kind from public.learner_activity a
   join eligible e on e.id=a.user_id cross join bounds b
   where a.recorded_at>=b.starts and a.recorded_at<b.ends
     and a.lesson_id in ('lesson-frontend-1','lesson-frontend-2','lesson-frontend-3',
       'lesson-frontend-4','lesson-frontend-5','lesson-frontend-6','lesson-frontend-7')
 ), totals as (
   select (select count(*) from eligible) as accounts,
     (select count(distinct user_id) from events where kind='started') as starters,
     (select count(*) from (select distinct user_id,lesson_id from events where kind='completed') c) as completions
 )
 select case when accounts<5 then null else jsonb_build_object(
   'since','2026-12-01',
   'through',((select ends from bounds) at time zone 'Africa/Lagos')::date-1,
   'verified_accounts',accounts,
   'started_learning',case when starters>=5 then starters else null end,
   'lesson_completions',case when starters>=5 and completions>=5 then completions else null end
 ) end from totals;
$$;
revoke all on function public.homepage_traction() from public;
grant execute on function public.homepage_traction() to anon, authenticated;
comment on function public.homepage_traction() is 'Fixed public campaign aggregates, completed Lagos days, approved email-confirmed accounts, test exclusions, small-count suppression. No row-level learner data.';
commit;
