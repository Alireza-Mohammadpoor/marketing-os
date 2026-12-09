import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { PerformanceSection } from '@/components/analytics/performance-section';
import { addDays, budgets, countBy, inRange, isDate, isOverdue, winRate } from '@/lib/insights/calc';
import { loadInsights } from '@/lib/insights/data';

type Search = { from?: string; to?: string; business?: string; status?: string; category?: string };
const box = 'rounded-md border border-input bg-background px-2 py-1.5 text-sm';

function Bars({ title, rows, empty = 'No matching records.' }: { title: string; rows: [string, number][]; empty?: string }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="rounded-lg border p-4">
      <h3 className="mb-2 text-sm font-medium">{title}</h3>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : rows.map(([k, n]) => (
        <div key={k} className="mb-2 text-sm">
          <div className="flex justify-between gap-2"><span>{k.replace('_', ' ')}</span><span>{n}</span></div>
          <div aria-hidden className="h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${(n / max) * 100}%` }} /></div>
        </div>
      ))}
    </section>
  );
}

export default async function Analytics({ searchParams }: { searchParams: Promise<Search> }) {
  const q = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const from = isDate(q.from) ? q.from : addDays(today, -89);
  const to = isDate(q.to) ? q.to : today;
  const data = await loadInsights();
  const business = q.business ?? '', status = q.status ?? '', category = q.category ?? '';
  const mine = <T extends { business_id: string }>(rows: T[]) => rows.filter((r) => !business || r.business_id === business);
  const campaigns = mine(data.campaigns).filter((c) => !status || c.status === status);
  const tasks = mine(data.tasks), leads = mine(data.leads);
  const newLeads = leads.filter((l) => inRange(l.created_at, from, to));
  const names = new Map(data.businesses.map((b) => [b.id, b.name]));
  const done = tasks.filter((t) => t.status === 'done');
  const tracked = data.tasks.every((t) => t.completed_at !== undefined);
  const unknown = done.filter((t) => !t.completed_at).length;
  const overdue = tasks.filter((t) => isOverdue(t, today)).length;
  const rate = winRate(newLeads);
  const money = budgets(campaigns.map((c) => ({ currency: data.businesses.find((b) => b.id === c.business_id)?.currency ?? null, budget: c.budget, spend: c.spend })));
  // Businesses are grouped by id so two with the same name stay separate.
  const perBusiness = (rows: { business_id: string }[]) => countBy(rows, (r) => r.business_id).map(([id, n], i, all): [string, number] => {
    const name = names.get(id)!;
    return [all.some(([other]) => other !== id && names.get(other) === name) ? `${name} (${id.slice(0, 4)})` : name, n];
  });
  const show = (c: string) => !category || category === c;
  const kpis: [string, string | number][] = [
    ['Businesses', business ? data.businesses.filter((b) => b.id === business).length : data.businesses.length],
    ['Active campaigns', mine(data.campaigns).filter((c) => c.status === 'active').length],
    ['Completed tasks', done.length], ['Pending tasks (includes overdue)', tasks.length - done.length], ['Overdue tasks', overdue],
    ['Total leads', leads.length], ['New leads in period', from > to ? 'Unavailable' : newLeads.length],
  ];
  const grid = 'mb-6 grid gap-3 md:grid-cols-2';
  return (
    <>
      <PageHeader title="Analytics" description="Current, non-archived records. The date range applies only to items labelled in period. Dates use UTC." />
      <PerformanceSection />
      <form key={JSON.stringify(q)} className="mb-4 flex flex-wrap items-end gap-2">
        <label className="text-xs">From<input type="date" name="from" defaultValue={from} className={`block ${box}`} /></label>
        <label className="text-xs">To<input type="date" name="to" defaultValue={to} className={`block ${box}`} /></label>
        <select name="business" aria-label="Business" defaultValue={business} className={box}><option value="">All businesses</option>{data.businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
        <select name="status" aria-label="Campaign status" defaultValue={status} className={box}><option value="">All campaign statuses</option>{['planned', 'active', 'paused', 'completed'].map((s) => <option key={s}>{s}</option>)}</select>
        <select name="category" aria-label="Category" defaultValue={category} className={box}><option value="">All categories</option>{['campaigns', 'tasks', 'leads'].map((s) => <option key={s}>{s}</option>)}</select>
        <Button size="sm" variant="outline">Apply</Button>
      </form>
      {from > to && <p role="alert" className="mb-4 text-sm text-destructive">The start date is after the end date, so period figures are unavailable.</p>}
      <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">{kpis.map(([k, v]) => <div key={k} className="rounded-lg border p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="text-2xl font-semibold">{v}</dd></div>)}</dl>
      {show('campaigns') && <div className={grid}>
        <Bars title="Campaigns by status" rows={countBy(campaigns, (c) => c.status)} />
        <Bars title="Campaign starts in period, by month" rows={countBy(campaigns.filter((c) => inRange(c.start_date, from, to)), (c) => c.start_date?.slice(0, 7))} />
        <Bars title="Campaigns by business" rows={perBusiness(campaigns)} />
        <section className="rounded-lg border p-4 text-sm"><h3 className="mb-2 font-medium">Campaign budgets (all dates, businessâ€™s current currency)</h3>
          {campaigns.length === 0 ? <p>No matching campaigns.</p> : Object.entries(money).map(([c, m]) => <p key={c}>{c}: budget {m.budget ?? 'unavailable'} ({m.missingBudget} missing), spend {m.spend ?? 'unavailable'} ({m.missingSpend} missing)</p>)}
        </section>
      </div>}
      {show('tasks') && <div className={grid}>
        <Bars title="Completed and pending tasks" rows={tasks.length ? [['completed', done.length], ['pending', tasks.length - done.length]] : []} />
        <Bars title="Tasks by priority" rows={countBy(tasks, (t) => t.priority)} />
        <div><Bars title="Tasks completed in period, by month" rows={tracked ? countBy(done.filter((t) => inRange(t.completed_at, from, to)), (t) => t.completed_at?.slice(0, 7)) : []} empty={tracked ? 'No recorded completions in this period.' : 'Unavailable: run the completed_at migration.'} />
          {tracked && unknown > 0 && <p className="mt-1 text-xs">{unknown} completed tasks have no recorded date and are not in this trend.</p>}</div>
      </div>}
      {show('leads') && <div className={grid}>
        <Bars title="Leads by status" rows={countBy(leads, (l) => l.status)} />
        <Bars title="Leads added in period, by month" rows={countBy(newLeads, (l) => l.created_at.slice(0, 7))} />
        <Bars title="Leads by business" rows={perBusiness(leads)} />
        <section className="rounded-lg border p-4 text-sm"><h3 className="mb-2 font-medium">Win rate of leads added in period</h3><p className="text-2xl font-semibold">{rate === null || from > to ? 'Unavailable' : `${rate.toFixed(1)}%`}</p><p>Won divided by won plus lost, using current status.</p></section>
      </div>}
    </>
  );
}
