begin;
create table public.purchase_interest (
 user_id uuid not null references auth.users(id) on delete cascade,
 offer_version text not null check(offer_version='module1-jan2027-v1'),
 choice text not null check(choice in ('yes','maybe','no')),
 price_ngn integer not null default 5000 check(price_ngn=5000),
 consent_version text not null default 'anonymous-investor-totals-v1',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 primary key(user_id,offer_version)
);
alter table public.purchase_interest enable row level security;
revoke all on public.purchase_interest from anon,authenticated;
grant select on public.purchase_interest to authenticated;
create policy interest_self_read on public.purchase_interest for select to authenticated using(user_id=auth.uid());
create function public.save_purchase_interest(answer text,version text) returns void language plpgsql security definer set search_path=public as $$ begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role in ('student','parent') and approval_status='approved') then raise exception 'Learner required'; end if;
 if answer not in ('yes','maybe','no') or version is distinct from 'module1-jan2027-v1' then raise exception 'Invalid answer or offer'; end if;
 if not exists(select 1 from public.learner_activity where user_id=auth.uid() and lesson_id='lesson-frontend-1' and kind='completed') then raise exception 'Complete introductory lesson first'; end if;
 insert into public.purchase_interest(user_id,offer_version,choice) values(auth.uid(),version,answer)
 on conflict(user_id,offer_version) do update set choice=excluded.choice,updated_at=now();
end $$;
revoke all on function public.save_purchase_interest(text,text) from public,anon;
grant execute on function public.save_purchase_interest(text,text) to authenticated;
create function public.purchase_interest_report(from_day date,to_day date) returns jsonb language plpgsql security definer set search_path=public as $$ declare result jsonb; begin
 if public.get_current_role() is distinct from 'admin' then raise exception 'Forbidden'; end if;
 if from_day is null or to_day is null or to_day<from_day or to_day-from_day>366 then raise exception 'Invalid period'; end if;
 with eligible as (
 select a.user_id from public.learner_activity a join public.profiles p on p.id=a.user_id
 where a.kind='completed' and a.lesson_id='lesson-frontend-1' and p.role in ('student','parent')
 and not exists(select 1 from public.traction_exclusions x where x.user_id=a.user_id)
 group by a.user_id having (min(a.recorded_at) at time zone 'Africa/Lagos')::date between from_day and to_day
 ), answers as (select i.* from public.purchase_interest i join eligible e on e.user_id=i.user_id where offer_version='module1-jan2027-v1')
 select jsonb_build_object('intent_eligible',(select count(*) from eligible),'intent_responses',count(*),'intent_yes',count(*) filter(where choice='yes'),'intent_maybe',count(*) filter(where choice='maybe'),'intent_no',count(*) filter(where choice='no'),'intent_yes_percent',round(100.0*count(*) filter(where choice='yes')/nullif(count(*),0),1),'intent_response_percent',round(100.0*count(*)/nullif((select count(*) from eligible),0),1)) into result from answers;
 return result;
end $$;
revoke all on function public.purchase_interest_report(date,date) from public,anon;
grant execute on function public.purchase_interest_report(date,date) to authenticated;
commit;
