-- Run in SQL Editor after migration 2. Everything is rolled back. An error means failure.
begin;
insert into auth.users(id,email) values ('00000000-0000-0000-0000-00000000000a','a@test.invalid'),('00000000-0000-0000-0000-00000000000b','b@test.invalid');
select set_config('t.ws',(select workspace_id::text from public.workspace_members where user_id='00000000-0000-0000-0000-00000000000a'),true);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}',true);
insert into public.businesses(workspace_id,name) values (current_setting('t.ws')::uuid,'A');
do $$ begin
  begin update public.businesses set workspace_id=gen_random_uuid(); raise exception 'FAIL: moved'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}',true);
do $$ declare n int; begin
  if exists(select 1 from public.businesses where workspace_id=current_setting('t.ws')::uuid) then raise exception 'FAIL: cross read'; end if;
  update public.businesses set name='x' where workspace_id=current_setting('t.ws')::uuid; get diagnostics n=row_count;
  if n>0 then raise exception 'FAIL: cross update'; end if;
  begin insert into public.businesses(workspace_id,name) values(current_setting('t.ws')::uuid,'x'); raise exception 'FAIL: cross insert'; exception when insufficient_privilege then null; end;
end $$;
reset role;
-- B joins A's workspace as member, then viewer
insert into public.workspace_members values (current_setting('t.ws')::uuid,'00000000-0000-0000-0000-00000000000b','member');
set local role authenticated;
do $$ begin
  begin update public.businesses set archived_at=now(); raise exception 'FAIL: member archived'; exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.workspace_members set role='viewer' where user_id='00000000-0000-0000-0000-00000000000b' and workspace_id=current_setting('t.ws')::uuid;
set local role authenticated;
do $$ declare n int; begin
  update public.businesses set name='x'; get diagnostics n=row_count;
  if n>0 then raise exception 'FAIL: viewer update'; end if;
end $$;
do $$ begin
  begin delete from public.businesses; raise exception 'FAIL: delete allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.workspace_members set role='admin' where user_id='00000000-0000-0000-0000-00000000000b' and workspace_id=current_setting('t.ws')::uuid;
set local role authenticated;
do $$ declare n int; begin
  update public.businesses set archived_at=now() where workspace_id=current_setting('t.ws')::uuid; get diagnostics n=row_count;
  if n<>1 then raise exception 'FAIL: admin archive'; end if;
  update public.businesses set archived_at=null where workspace_id=current_setting('t.ws')::uuid;
end $$;
reset role;
set local role anon;
do $$ begin
  begin perform 1 from public.businesses; raise exception 'FAIL: anon read'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'PASS' as result;
rollback;
