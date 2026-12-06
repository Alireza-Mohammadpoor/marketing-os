-- Read-only. Compare with Analytics (All businesses, all statuses). SQL Editor bypasses RLS, so rows are grouped by workspace.
with b as (select id, workspace_id from public.businesses where archived_at is null)
select b.workspace_id, 'businesses' as metric, count(*) from b group by 1
union all select b.workspace_id, 'campaigns '||c.status, count(*) from public.campaigns c join b on b.id=c.business_id where c.archived_at is null group by 1,2
union all select b.workspace_id, 'tasks '||t.status, count(*) from public.tasks t join b on b.id=t.business_id where t.archived_at is null group by 1,2
union all select b.workspace_id, 'overdue tasks', count(*) from public.tasks t join b on b.id=t.business_id where t.archived_at is null and t.status<>'done' and t.due_date < (now() at time zone 'utc')::date group by 1
union all select b.workspace_id, 'leads '||l.status, count(*) from public.leads l join b on b.id=l.business_id where l.archived_at is null group by 1,2
order by 1,2;
