begin;
-- Feedback eligibility queries run as the learner and must see their own completions.
-- Writes remain restricted to the validated activity RPC.
create policy activity_self_read on public.learner_activity
for select to authenticated using (user_id = auth.uid());
commit;
