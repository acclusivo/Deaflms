begin;
create or replace function public.admin_assessment_save(definition jsonb) returns void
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
commit;
