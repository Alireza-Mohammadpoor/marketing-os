-- Migration 3: campaigns, tasks, leads. Run once, after migration 2. Non-destructive.
begin;
create table public.campaigns (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null, business_id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 160),
  status text not null default 'planned' check (status in ('planned','active','paused','completed')),
  objective text, description text, channels text, kpis text,
  budget numeric(14,2) check (budget >= 0), spend numeric(14,2) check (spend >= 0),
  start_date date, end_date date check (end_date >= start_date),
  unique (id, business_id)
);
create table public.tasks (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null, business_id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 160),
  status text not null default 'todo' check (status in ('todo','in_progress','done')),
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  due_date date, campaign_id uuid, assignee_id uuid, description text,
  foreign key (campaign_id, business_id) references public.campaigns(id, business_id),
  foreign key (workspace_id, assignee_id) references public.workspace_members(workspace_id, user_id) on delete set null (assignee_id)
);
create table public.leads (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null, business_id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 160),
  status text not null default 'new' check (status in ('new','contacted','qualified','won','lost')),
  email text, phone text, source text, follow_up_date date, campaign_id uuid, notes text,
  foreign key (campaign_id, business_id) references public.campaigns(id, business_id)
);
do $$
declare t text; cols text;
begin
  foreach t in array array['campaigns','tasks','leads'] loop
    execute format('alter table public.%I add archived_at timestamptz, add created_at timestamptz not null default now(), add updated_at timestamptz not null default now(), add foreign key (business_id, workspace_id) references public.businesses(id, workspace_id) on delete cascade', t);
    execute format('create index on public.%I (business_id, archived_at)', t);
    execute format('create trigger set_updated before update on public.%I for each row execute function public.set_updated_at()', t);
    execute format('create trigger guard_archive before update on public.%I for each row execute function public.guard_business_archive()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    select string_agg(quote_ident(column_name), ',') into cols from information_schema.columns
      where table_schema='public' and table_name=t and column_name not in ('id','workspace_id','business_id','archived_at','created_at','updated_at');
    execute format('grant insert (workspace_id,business_id,%s), update (archived_at,%s) on public.%I to authenticated', cols, cols, t);
    execute format('create policy r on public.%I for select to authenticated using (public.is_workspace_member(workspace_id))', t);
    execute format($p$create policy i on public.%I for insert to authenticated with check (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[]))$p$, t);
    execute format($p$create policy u on public.%I for update to authenticated using (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[])) with check (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[]))$p$, t);
  end loop;
end $$;
commit;
