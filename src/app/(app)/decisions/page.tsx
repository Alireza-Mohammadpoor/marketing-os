import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { getSessionContext } from '@/lib/auth/context';
import { getBusinessContext } from '@/lib/business/context';
import { OPTIONS, parseFilters } from '@/lib/decisions/filters';
import { createClient } from '@/lib/supabase/server';
import { openEvent } from '../calendar/actions';
import { DecisionControls } from './controls';

type Rec = { id: string; business_id: string; type: 'task' | 'campaign'; title: string; detail: string; rationale: string; priority: string; status: string; record_id: string | null;
  ai_reports: { created_at: string } | null };
const SIZE = 20;
const LABELS: Record<string, string> = { active: 'Active business', all: 'All businesses', type: 'All types', priority: 'All priorities', status: 'All statuses' };

export default async function Decisions({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const filters = parseFilters(await searchParams);
  const [{ role }, { businesses, active, failed }] = await Promise.all([getSessionContext(), getBusinessContext()]);
  if (failed) throw new Error('Could not load businesses');
  const ids = filters.scope === 'all' ? businesses.map((b) => b.id) : active ? [active.id] : [];
  const names = new Map(businesses.map((b) => [b.id, b.name]));
  const db = await createClient();
  const counts = await Promise.all(OPTIONS.status.slice(1).map(async (s) => {
    const { count, error } = await db.from('ai_recommendations').select('id', { count: 'exact', head: true }).in('business_id', ids).eq('status', s);
    if (error) throw new Error('Could not load decisions. Check that the AI migration has been run.');
    return [s, count ?? 0] as const;
  }));
  let query = db.from('ai_recommendations').select('*, ai_reports(created_at)', { count: 'exact' }).in('business_id', ids);
  for (const k of ['type', 'priority', 'status'] as const) if (filters[k]) query = query.eq(k, filters[k]);
  const from = (filters.page - 1) * SIZE;
  const { data, error, count } = await query.order('ai_reports(created_at)', { ascending: false }).order('id').range(from, from + SIZE - 1);
  if (error) { console.error('[decisions]', error.code, error.message); throw new Error('Could not load decisions'); }
  const recs = data as Rec[];
  // Names of created records, read through RLS and limited to the same businesses.
  const made = new Map<string, { name: string; archived_at: string | null }>();
  for (const table of ['tasks', 'campaigns'] as const) {
    const wanted = recs.flatMap((r) => (r.record_id && `${r.type}s` === table ? [r.record_id] : []));
    if (!wanted.length) continue;
    const res = await db.from(table).select('id, name, archived_at').in('id', wanted).in('business_id', ids);
    if (res.error) throw new Error('Could not load created records');
    for (const x of res.data) made.set(x.id, x);
  }
  const pageLink = (page: number) => `/decisions?${new URLSearchParams({ ...filters, page: String(page) })}`;
  return (
    <>
      <PageHeader title="Decision Center" description={filters.scope === 'all' ? 'All current businesses' : (active?.name ?? 'No business yet')} />
      <dl className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">{counts.map(([s, n]) => <div key={s} className="rounded-lg border p-3"><dt className="text-xs capitalize text-muted-foreground">{s}</dt><dd className="text-2xl font-semibold">{n}</dd></div>)}</dl>
      <form key={JSON.stringify(filters)} className="mb-4 flex flex-wrap gap-2">
        {(['scope', 'type', 'priority', 'status'] as const).map((k) => (
          <select key={k} name={k} aria-label={k} defaultValue={filters[k]} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm capitalize">
            {OPTIONS[k].map((o) => <option key={o} value={o}>{o === '' ? LABELS[k] : (LABELS[o] ?? o)}</option>)}
          </select>
        ))}
        <Button size="sm" variant="outline">Apply</Button>
      </form>
      {counts[0]![1] === 0 && <p className="mb-4 text-sm">No pending decisions. <Link className="underline" href="/strategist">Generate recommendations in AI Strategist</Link>.</p>}
      {recs.length === 0 && <p className="text-sm text-muted-foreground">No recommendations match these filters.</p>}
      <ul className="space-y-3">
        {recs.map((r) => {
          const record = r.record_id ? made.get(r.record_id) : undefined;
          return (
            <li key={r.id} className="space-y-2 break-words rounded-lg border p-3 text-sm">
              <h2 className="text-base font-medium">{r.title}</h2>
              <p className="text-muted-foreground">{names.get(r.business_id)}, {r.type}, {r.priority} priority, <strong>{r.status}</strong>, created {r.ai_reports?.created_at.slice(0, 10) ?? 'date unavailable'}</p>
              <p><span className="font-medium">AI rationale:</span> {r.rationale}</p>
              <details><summary className="cursor-pointer">View full details</summary><p className="mt-1 whitespace-pre-wrap">{r.detail}</p></details>
              {role !== 'viewer' && <DecisionControls id={r.id} type={r.type} status={r.status} />}
              {r.status === 'converted' && (record ? (
                <form action={openEvent.bind(null, r.business_id, r.type === 'task' ? 'tasks' : 'campaigns', r.record_id!)}>
                  <Button size="sm" variant="outline">Open {r.type}: {record.name}{record.archived_at ? ' (archived)' : ''}</Button>
                </form>
              ) : <p>The linked {r.type} is not available.</p>)}
            </li>
          );
        })}
      </ul>
      <nav className="mt-4 flex gap-3 text-sm" aria-label="Pages">
        {filters.page > 1 && <Link className="underline" href={pageLink(filters.page - 1)}>Previous</Link>}
        {from + recs.length < (count ?? 0) && <Link className="underline" href={pageLink(filters.page + 1)}>Next</Link>}
      </nav>
    </>
  );
}
