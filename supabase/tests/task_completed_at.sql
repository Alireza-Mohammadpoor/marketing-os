-- Run after migration 4. Rolled back. An error means failure.
begin;
insert into auth.users(id,email) values ('00000000-0000-0000-0000-00000000000c','c@test.invalid');
select set_config('t.ws',(select workspace_id::text from public.workspace_members where user_id='00000000-0000-0000-0000-00000000000c'),true);
insert into public.businesses(workspace_id,name) values (current_setting('t.ws')::uuid,'T');
insert into public.tasks(workspace_id,business_id,name) select workspace_id,id,'t' from public.businesses where workspace_id=current_setting('t.ws')::uuid;
do $$ declare w uuid := current_setting('t.ws')::uuid; v timestamptz; begin
  update public.tasks set status='done' where workspace_id=w returning completed_at into v;
  if v is null then raise exception 'FAIL: not set'; end if;
  update public.tasks set completed_at='2000-01-01' where workspace_id=w returning completed_at into v;
  if v is distinct from now() then raise exception 'FAIL: overwritten'; end if;
  update public.tasks set status='todo' where workspace_id=w returning completed_at into v;
  if v is not null then raise exception 'FAIL: not cleared'; end if;
end $$;
select 'PASS' as result;
rollback;
