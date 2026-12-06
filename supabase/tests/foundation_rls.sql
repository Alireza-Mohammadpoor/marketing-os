-- Manual RLS check for the foundation migration.
-- Run in the Supabase SQL Editor AFTER applying the migration.
-- It creates two temporary users, runs assertions as "authenticated", then ROLLS BACK.
-- Success = a notice "All foundation RLS checks passed." and no error.
-- STATUS: written, not yet run.
begin;

do $$
declare
  v_a uuid := '00000000-0000-0000-0000-0000000000a1';
  v_b uuid := '00000000-0000-0000-0000-0000000000b1';
  v_b_ws uuid;
  n int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (v_a, 'authenticated', 'authenticated', 'alice@test.local', '{"full_name":"Alice"}'),
    (v_b, 'authenticated', 'authenticated', 'bob@test.local',   '{"full_name":"Bob"}');

  select id into v_b_ws from public.workspaces where created_by = v_b;
  if v_b_ws is null then raise exception 'FAIL: signup trigger did not create a workspace'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub', v_a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into n from public.workspaces;
  if n <> 1 then raise exception 'FAIL: Alice sees % workspaces (expected 1)', n; end if;

  select count(*) into n from public.workspace_members;
  if n <> 1 then raise exception 'FAIL: Alice sees % memberships (expected 1)', n; end if;

  select count(*) into n from public.profiles;
  if n <> 1 then raise exception 'FAIL: Alice sees % profiles (expected 1)', n; end if;

  update public.workspaces set name = 'hacked' where id = v_b_ws;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: Alice modified Bob''s workspace'; end if;

  update public.workspaces set name = 'Renamed by owner' where created_by = v_a;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FAIL: Alice could not rename her own workspace'; end if;

  begin
    insert into public.workspace_members (workspace_id, user_id, role) values (v_b_ws, v_a, 'owner');
    raise exception 'FAIL: Alice inserted herself into Bob''s workspace';
  exception when insufficient_privilege then
    null; -- expected
  end;

  reset role;
  raise notice 'All foundation RLS checks passed.';
end;
$$;

rollback;
