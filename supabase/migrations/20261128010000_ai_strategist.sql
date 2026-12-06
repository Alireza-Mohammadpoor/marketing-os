-- Migration 5: AI reports and recommendations. Non-destructive. Run once.
begin;
create table public.ai_reports (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null, business_id uuid not null,
  kind text not null check (kind in ('strategy','campaigns','content','leads')),
  content jsonb not null check (pg_column_size(content) < 100000),
  created_at timestamptz not null default now(),
  unique (id, business_id, workspace_id),
  foreign key (business_id, workspace_id) references public.businesses(id, workspace_id) on delete cascade
);
create table public.ai_recommendations (
  id uuid primary key default gen_random_uuid(), report_id uuid not null, workspace_id uuid not null, business_id uuid not null,
  type text not null check (type in ('task','campaign')),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  detail text not null check (char_length(detail) <= 3000), rationale text not null, priority text not null check (priority in ('low','medium','high')),
  status text not null default 'pending' check (status in ('pending','accepted','rejected','converted')), record_id uuid,
  foreign key (report_id, business_id, workspace_id) references public.ai_reports(id, business_id, workspace_id) on delete cascade
);
create index on public.ai_reports (business_id, created_at desc);
create index on public.ai_recommendations (report_id);
create function public.expand_ai_report() returns trigger language plpgsql set search_path='' as $$
begin
  insert into public.ai_recommendations(report_id,workspace_id,business_id,type,title,detail,rationale,priority)
  select new.id,new.workspace_id,new.business_id,r->>'type',r->>'title',r->>'detail',r->>'rationale',r->>'priority'
  from jsonb_array_elements(new.content->'recommendations') r;
  return new;
end $$;
create trigger expand after insert on public.ai_reports for each row execute function public.expand_ai_report();
-- Atomic; the row lock and status check stop duplicates on retry. Runs under the caller's RLS.
create function public.convert_recommendation(rec uuid, on_date date) returns uuid language plpgsql security invoker set search_path='' as $$
declare r public.ai_recommendations; made uuid;
begin
  select * into r from public.ai_recommendations where id=rec for update;
  if not found then raise exception 'Not available' using errcode='42501'; end if;
  if r.status='converted' then return r.record_id; end if;
  if r.status<>'accepted' then raise exception 'Accept first'; end if;
  if not exists(select 1 from public.businesses where id=r.business_id and archived_at is null) then raise exception 'Business archived'; end if;
  if r.type='task' then
    insert into public.tasks(workspace_id,business_id,name,description,priority,due_date) values(r.workspace_id,r.business_id,r.title,r.detail,r.priority,on_date) returning id into made;
  else
    insert into public.campaigns(workspace_id,business_id,name,description,start_date) values(r.workspace_id,r.business_id,r.title,r.detail,on_date) returning id into made;
  end if;
  update public.ai_recommendations set status='converted', record_id=made where id=rec;
  return made;
end $$;
revoke execute on function public.convert_recommendation(uuid,date) from public, anon;
grant execute on function public.convert_recommendation(uuid,date) to authenticated;
do $$ declare t text; begin
  foreach t in array array['ai_reports','ai_recommendations'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert on public.%I to authenticated', t);
    execute format('create policy r on public.%I for select to authenticated using (public.is_workspace_member(workspace_id))', t);
    execute format($p$create policy i on public.%I for insert to authenticated with check (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[]))$p$, t);
  end loop;
end $$;
grant update (title,detail,status,record_id) on public.ai_recommendations to authenticated;
create policy u on public.ai_recommendations for update to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[]))
  with check (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[]));
commit;
