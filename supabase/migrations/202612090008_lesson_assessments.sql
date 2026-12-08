-- Reusable lesson assessments. Answer keys and grading stay in PostgreSQL.
begin;
create table public.lesson_assessments (
 id text primary key,
 course_id text not null references public.courses(id),
 lesson_id text not null,
 version integer not null check(version>0),
 title text not null check(length(title) between 3 and 120),
 questions jsonb not null check(jsonb_typeof(questions)='array' and jsonb_array_length(questions) between 1 and 12),
 answer_key jsonb not null check(jsonb_typeof(answer_key)='object'),
 pass_required integer not null check(pass_required>0),
 is_published boolean not null default false,
 is_free boolean not null default false,
 free_until timestamptz,
 created_at timestamptz not null default now(),
 unique(lesson_id,version),
 check(pass_required<=jsonb_array_length(questions))
);
create unique index assessment_one_published_lesson on public.lesson_assessments(lesson_id) where is_published;
create table public.assessment_attempts (
 id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 assessment_id text not null references public.lesson_assessments(id),
 score integer not null,
 total integer not null,
 passed boolean not null,
 results jsonb not null,
 created_at timestamptz not null default now(),
 check(score>=0 and score<=total and total>0)
);
create index assessment_attempts_user on public.assessment_attempts(user_id,assessment_id,created_at);
alter table public.lesson_assessments enable row level security;
alter table public.assessment_attempts enable row level security;
revoke all on public.lesson_assessments, public.assessment_attempts from anon,authenticated;
-- All reads and writes use narrowly scoped functions below, including own results.
create function public.assessment_access(a public.lesson_assessments) returns boolean
language sql stable security definer set search_path='' as $$
 select auth.uid() is not null
 and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('student','parent') and p.approval_status='approved')
 and exists(select 1 from public.courses c where c.id=a.course_id and c.is_published)
 and a.is_published and (a.is_free or coalesce(now()<a.free_until,false) or exists(select 1 from public.course_enrollments e where e.user_id=auth.uid() and e.course_id=a.course_id and e.status='active'));
$$;
revoke all on function public.assessment_access(public.lesson_assessments) from public;
create function public.get_lesson_assessment(lesson_key text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare a public.lesson_assessments; result jsonb;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 select * into a from public.lesson_assessments where lesson_id=lesson_key and is_published;
 if not found then return null; end if;
 if public.assessment_access(a) is not true then raise exception 'Lesson access required'; end if;
 select jsonb_build_object('id',a.id,'lessonId',a.lesson_id,'title',a.title,'version',a.version,'questions',(select jsonb_agg(value-'explanation') from jsonb_array_elements(a.questions)),'passRequired',a.pass_required,
 'attempts',(select count(*) from public.assessment_attempts t where t.user_id=auth.uid() and t.assessment_id=a.id),
 'passed',exists(select 1 from public.assessment_attempts t where t.user_id=auth.uid() and t.assessment_id=a.id and t.passed)) into result;
 return result;
end $$;
create function public.submit_lesson_assessment(assessment_key text, request_id uuid, responses jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a public.lesson_assessments; previous public.assessment_attempts; q jsonb; f jsonb; answer jsonb; correct boolean; points integer:=0; results jsonb:='[]';
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if request_id is null or responses is null or jsonb_typeof(responses)<>'object' or octet_length(responses::text)>24000 then raise exception 'Invalid responses'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 select * into previous from public.assessment_attempts where id=request_id;
 if found then
   if previous.user_id<>auth.uid() or previous.assessment_id<>assessment_key then raise exception 'Invalid request'; end if;
   return jsonb_build_object('score',previous.score,'total',previous.total,'passed',previous.passed,'results',previous.results);
 end if;
 select * into a from public.lesson_assessments where id=assessment_key;
 if not found or public.assessment_access(a) is not true then raise exception 'Lesson access required'; end if;
 if exists(select 1 from public.assessment_attempts where user_id=auth.uid() and created_at>now()-interval '5 seconds') then raise exception 'Please wait a few seconds before retrying'; end if;
 if (select count(*) from jsonb_object_keys(responses))<>jsonb_array_length(a.questions) then raise exception 'Answer every question'; end if;
 for q in select value from jsonb_array_elements(a.questions) loop
   answer:=responses->(q->>'id');
   if answer is null then raise exception 'Answer every question'; end if;
   if q->>'type'='choice' then
     if jsonb_typeof(answer)<>'string' or not exists(select 1 from jsonb_array_elements(q->'options') o where o->>'id'=(answer#>>'{}')) then raise exception 'Choose an available answer'; end if;
     correct:=answer=a.answer_key->(q->>'id');
   elsif q->>'type'='builder' then
     if jsonb_typeof(answer)<>'object' or (select count(*) from jsonb_object_keys(answer))<>jsonb_array_length(q->'fields') then raise exception 'Complete every field'; end if;
     correct:=true;
     for f in select value from jsonb_array_elements(q->'fields') loop
       if jsonb_typeof(answer->(f->>'id')) is distinct from 'string' or length(answer->>(f->>'id'))>200 then raise exception 'Invalid field'; end if;
       if f->>'kind'='select' and not exists(select 1 from jsonb_array_elements_text(f->'options') o where o=answer->>(f->>'id')) then raise exception 'Invalid field option'; end if;
       correct:=correct and trim(answer->>(f->>'id'))=trim(a.answer_key->(q->>'id')->>(f->>'id'));
     end loop;
   else raise exception 'Unsupported question'; end if;
   if correct then points:=points+1; end if;
   results:=results||jsonb_build_array(jsonb_build_object('id',q->>'id','correct',correct,'explanation',q->>'explanation'));
 end loop;
 insert into public.assessment_attempts(id,user_id,assessment_id,score,total,passed,results)
 values(request_id,auth.uid(),a.id,points,jsonb_array_length(a.questions),points>=a.pass_required,results);
 return jsonb_build_object('score',points,'total',jsonb_array_length(a.questions),'passed',points>=a.pass_required,'results',results);
end $$;
create function public.admin_assessment_save(definition jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare q jsonb; f jsonb; key jsonb; a public.lesson_assessments;
begin
 if not exists(select 1 from public.profiles where id=auth.uid() and role='admin' and approval_status='approved') then raise exception 'Administrator required'; end if;
 if definition is null or octet_length(definition::text)>64000 or jsonb_typeof(definition->'questions') is distinct from 'array' or jsonb_array_length(definition->'questions') not between 1 and 12 then raise exception 'Invalid questions'; end if;
 if coalesce(length(definition->>'id'),0) not between 1 and 200 or coalesce(length(definition->>'lesson_id'),0) not between 1 and 200 or jsonb_typeof(definition->'answer_key') is distinct from 'object' then raise exception 'Invalid assessment identifiers or answer key'; end if;
 if (select count(*) from jsonb_object_keys(definition->'answer_key'))<>jsonb_array_length(definition->'questions') then raise exception 'Answer key must match every question'; end if;
 if (select count(distinct x->>'id') from jsonb_array_elements(definition->'questions') x)<>jsonb_array_length(definition->'questions') then raise exception 'Question IDs must be unique'; end if;
 for q in select value from jsonb_array_elements(definition->'questions') loop
   key:=definition->'answer_key'->(q->>'id');
   if coalesce(q->>'id','') !~ '^[a-z][a-z0-9_-]{0,63}$' then raise exception 'Invalid question ID'; end if;
   if coalesce(length(q->>'prompt'),0) not between 3 and 500 or coalesce(length(q->>'explanation'),0) not between 3 and 1000 then raise exception 'Add a prompt and explanation'; end if;
   if q->>'type'='choice' then
     if jsonb_typeof(q->'options') is distinct from 'array' or jsonb_array_length(q->'options') not between 2 and 6 or jsonb_typeof(key) is distinct from 'string' then raise exception 'Invalid choices'; end if;
     if not exists(select 1 from jsonb_array_elements(q->'options') o where o->>'id'=(key#>>'{}')) then raise exception 'Answer must match a choice'; end if;
     if (select count(distinct o->>'id') from jsonb_array_elements(q->'options') o)<>jsonb_array_length(q->'options') or exists(select 1 from jsonb_array_elements(q->'options') o where coalesce(length(o->>'label'),0) not between 1 and 500 or coalesce(length(o->>'id'),0) not between 1 and 64) then raise exception 'Add unique choices with labels'; end if;
   elsif q->>'type'='builder' then
     if jsonb_typeof(q->'fields') is distinct from 'array' or jsonb_array_length(q->'fields') not between 1 and 5 or jsonb_typeof(key) is distinct from 'object' or coalesce(length(q->>'template'),0) not between 1 and 2000 then raise exception 'Invalid builder'; end if;
     if (select count(distinct field_item->>'id') from jsonb_array_elements(q->'fields') field_item)<>jsonb_array_length(q->'fields') or (select count(*) from jsonb_object_keys(key))<>jsonb_array_length(q->'fields') then raise exception 'Builder fields must be unique and match the answer key'; end if;
     for f in select value from jsonb_array_elements(q->'fields') loop
       if coalesce(f->>'id','') !~ '^[a-z][a-z0-9_-]{0,63}$' or coalesce(length(f->>'label'),0) not between 1 and 200 or length(key->>(f->>'id'))>200 then raise exception 'Invalid builder field'; end if;
       if coalesce(f->>'kind','') not in ('text','select') or jsonb_typeof(key->(f->>'id')) is distinct from 'string' then raise exception 'Invalid field'; end if;
       if f->>'kind'='select' and (jsonb_typeof(f->'options') is distinct from 'array' or not exists(select 1 from jsonb_array_elements_text(f->'options') o where o=key->>(f->>'id'))) then raise exception 'Invalid field choices'; end if;
     end loop;
   else raise exception 'Unsupported question type'; end if;
 end loop;
 select * into a from public.lesson_assessments where id=definition->>'id';
 if found and (a.questions is distinct from definition->'questions' or a.answer_key is distinct from definition->'answer_key' or a.pass_required is distinct from (definition->>'pass_required')::integer or a.lesson_id is distinct from definition->>'lesson_id' or a.course_id is distinct from definition->>'course_id' or a.version is distinct from (definition->>'version')::integer) then
   raise exception 'Create a new ID and version to change assessment content';
 end if;
 if coalesce((definition->>'is_published')::boolean,false) then update public.lesson_assessments set is_published=false where lesson_id=definition->>'lesson_id'; end if;
 insert into public.lesson_assessments(id,course_id,lesson_id,version,title,questions,answer_key,pass_required,is_published,is_free,free_until)
 values(definition->>'id',definition->>'course_id',definition->>'lesson_id',(definition->>'version')::integer,definition->>'title',definition->'questions',definition->'answer_key',(definition->>'pass_required')::integer,coalesce((definition->>'is_published')::boolean,false),coalesce((definition->>'is_free')::boolean,false),(definition->>'free_until')::timestamptz)
 on conflict(id) do update set title=excluded.title,is_published=excluded.is_published,is_free=excluded.is_free,free_until=excluded.free_until;
end $$;
create function public.admin_assessment_report() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not exists(select 1 from public.profiles where id=auth.uid() and role='admin' and approval_status='approved') then raise exception 'Administrator required'; end if;
 with attempts as (
 select t.*,row_number() over(partition by t.user_id,t.assessment_id order by t.created_at,t.id) as position
 from public.assessment_attempts t join public.profiles p on p.id=t.user_id join auth.users u on u.id=p.id
 where p.role in ('student','parent') and p.approval_status='approved' and u.email_confirmed_at is not null
 and not exists(select 1 from public.traction_exclusions e where e.user_id=t.user_id)
 )
 select coalesce(jsonb_agg(jsonb_build_object('definition',to_jsonb(a),'participants',(select count(distinct user_id) from attempts t where t.assessment_id=a.id),'attempts',(select count(*) from attempts t where t.assessment_id=a.id),'passedLearners',(select count(distinct user_id) from attempts t where t.assessment_id=a.id and passed),'firstAttemptPasses',(select count(*) from attempts t where t.assessment_id=a.id and position=1 and passed),'questions',(select coalesce(jsonb_agg(r),'[]') from (select x->>'id' as id,count(*) as answers,count(*) filter(where (x->>'correct')::boolean) as correct from attempts t cross join lateral jsonb_array_elements(t.results) x where t.assessment_id=a.id and position=1 group by x->>'id') r)) order by a.lesson_id,a.version),'[]') into result from public.lesson_assessments a;
 return result;
end $$;
revoke all on function public.get_lesson_assessment(text),public.submit_lesson_assessment(text,uuid,jsonb),public.admin_assessment_save(jsonb),public.admin_assessment_report() from public,anon;
grant execute on function public.get_lesson_assessment(text),public.submit_lesson_assessment(text,uuid,jsonb),public.admin_assessment_save(jsonb),public.admin_assessment_report() to authenticated;
commit;
