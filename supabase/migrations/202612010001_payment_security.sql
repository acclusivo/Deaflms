begin;
-- Preserve rows; replace unsafe policies on the authorization and billing boundary.
do $$ declare p record; begin
 for p in select tablename,policyname from pg_policies where schemaname='public' and tablename in ('profiles','payments','course_enrollments') loop
 execute format('drop policy %I on public.%I',p.policyname,p.tablename);
 end loop;
end $$;
create or replace function public.get_current_role() returns text language sql stable security definer set search_path = public as $$ select role from public.profiles where id=auth.uid() and approval_status='approved' $$;
create policy profiles_read on public.profiles for select to authenticated using (id=auth.uid() or public.get_current_role()='admin');
create policy profiles_insert on public.profiles for insert to authenticated with check (id=auth.uid() and role in ('student','parent') and approval_status='approved');
create policy profiles_update on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create or replace function public.protect_profile_role() returns trigger language plpgsql set search_path=public as $$ begin
 if current_user in ('authenticated','anon') and (new.role is distinct from old.role or new.approval_status is distinct from old.approval_status) then raise exception 'Role changes require trusted administration'; end if;
 return new; end $$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles for each row execute function public.protect_profile_role();
create policy payments_read on public.payments for select to authenticated using(user_id=auth.uid() or public.get_current_role()='admin');
create policy payments_submit on public.payments for insert to authenticated with check(user_id=auth.uid() and status='pending' and method='manual_bank_transfer' and amount_ngn=5000 and course_id='course-frontend-web-1' and reviewed_by is null and reviewed_at is null and admin_notes is null and selar_transaction_id is null);
create policy enrollment_read on public.course_enrollments for select to authenticated using(user_id=auth.uid() or public.get_current_role()='admin');
-- No browser update/insert policy can activate enrolment or confirm payments.
create or replace function public.review_manual_payment(payment_key text, decision text, notes text default '') returns jsonb language plpgsql security definer set search_path=public as $$
declare p public.payments; target_status text;
begin
 if public.get_current_role() is distinct from 'admin' then raise exception 'Forbidden'; end if;
 if decision is null or decision not in ('confirm','reject') or length(notes)>2000 then raise exception 'Invalid decision'; end if;
 select * into p from public.payments where id=payment_key for update;
 if not found then raise exception 'Payment not found'; end if;
 target_status := case when decision='confirm' then 'confirmed' else 'rejected' end;
 if p.status=target_status then return jsonb_build_object('id',p.id,'status',p.status); end if;
 if p.status<>'pending' or p.method<>'manual_bank_transfer' or p.amount_ngn<>5000 or p.course_id<>'course-frontend-web-1' or p.user_id is null then raise exception 'Payment cannot be reviewed'; end if;
 update public.payments set status=target_status, admin_notes=notes, reviewed_by=auth.uid()::text, reviewed_at=now(),updated_at=now() where id=p.id;
 if decision='confirm' then
 insert into public.course_enrollments(id,user_id,course_id,course_title,payment_id,activated_via,status) values(gen_random_uuid()::text,p.user_id,p.course_id,p.course_title,p.id,'manual_admin_approval','active') on conflict(user_id,course_id) do update set status='active', payment_id=excluded.payment_id,activated_via=excluded.activated_via;
 end if;
 return jsonb_build_object('id',p.id,'status',target_status);
end $$;
revoke all on function public.review_manual_payment(text,text,text) from public,anon;
grant execute on function public.review_manual_payment(text,text,text) to authenticated;
commit;
