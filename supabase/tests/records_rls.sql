-- Run after migration 3. Rolled back. An error means failure.
begin;
insert into auth.users(id,email) values ('00000000-0000-0000-0000-00000000000a','a@test.invalid'),('00000000-0000-0000-0000-00000000000b','b@test.invalid');
select set_config('t.ws',(select workspace_id::text from public.workspace_members where user_id='00000000-0000-0000-0000-00000000000a'),true);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}',true);
insert into public.businesses(workspace_id,name) values (current_setting('t.ws')::uuid,'One'),(current_setting('t.ws')::uuid,'Two');
insert into public.campaigns(workspace_id,business_id,name) select workspace_id,id,'C' from public.businesses where name='One';
insert into public.leads(workspace_id,business_id,name) select workspace_id,business_id,'L' from public.campaigns;
do $$ begin
  begin
    insert into public.tasks(workspace_id,business_id,name,campaign_id)
    select b.workspace_id,b.id,'T',c.id from public.businesses b, public.campaigns c where b.name='Two';
    raise exception 'FAIL: cross-business link';
  exception when foreign_key_violation then null; end;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}',true);
do $$ begin
  if exists(select 1 from public.campaigns where workspace_id=current_setting('t.ws')::uuid)
     or exists(select 1 from public.leads where workspace_id=current_setting('t.ws')::uuid) then raise exception 'FAIL: cross-workspace read'; end if;
end $$;
select 'PASS' as result;
rollback;
