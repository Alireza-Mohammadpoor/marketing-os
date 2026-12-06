-- Migration 2: businesses. Run once, after foundation. Non-destructive.
begin;
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  industry text, description text, target_audience text, geographic_market text,
  positioning text, challenges text, objectives text, priorities text,
  products text, competitors text, channels text,
  budget numeric(14,2) check (budget >= 0 and budget <> 'NaN'),
  currency text check (currency ~ '^[A-Z]{3}$'),
  budget_period text check (budget_period in ('monthly','quarterly','yearly')),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id), -- target for composite FKs in later modules
  check (concat_ws('',industry,description,target_audience,geographic_market,positioning,challenges,objectives,priorities,products,competitors,channels) is null
    or char_length(concat_ws('',industry,description,target_audience,geographic_market,positioning,challenges,objectives,priorities,products,competitors,channels)) <= 40000)
);
create index businesses_workspace_idx on public.businesses(workspace_id, archived_at);
create trigger businesses_updated before update on public.businesses
  for each row execute function public.set_updated_at();

create function public.guard_business_archive() returns trigger language plpgsql set search_path='' as $$
begin
  if new.archived_at is distinct from old.archived_at and not public.has_workspace_role(old.workspace_id, array['owner','admin']::public.workspace_role[]) then
    raise exception 'Only owners and admins can archive or restore' using errcode='42501';
  end if;
  return new;
end $$;
create trigger businesses_guard_archive before update on public.businesses
  for each row execute function public.guard_business_archive();

alter table public.businesses enable row level security;
revoke all on public.businesses from anon, authenticated;
grant select on public.businesses to authenticated;
do $$
declare cols text := 'name,industry,description,target_audience,geographic_market,positioning,challenges,objectives,priorities,products,competitors,channels,budget,currency,budget_period';
begin
  execute format('grant insert (workspace_id,%s) on public.businesses to authenticated', cols);
  execute format('grant update (archived_at,%s) on public.businesses to authenticated', cols);
end $$;
create policy b_select on public.businesses for select to authenticated using (public.is_workspace_member(workspace_id));
create policy b_insert on public.businesses for insert to authenticated
  with check (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[]));
create policy b_update on public.businesses for update to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[]))
  with check (public.has_workspace_role(workspace_id, array['owner','admin','member']::public.workspace_role[]));
commit;
