import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { getSessionContext } from '@/lib/auth/context';
import { getBusinessContext } from '@/lib/business/context';
import { calendarDays, isDate, shift, type View } from '@/lib/insights/calc';
import { loadInsights } from '@/lib/insights/data';
import { openEvent } from './actions';

type Search = { view?: string; date?: string; business?: string; type?: string };
const box = 'rounded-md border border-input bg-background px-2 py-1.5 text-sm';

export default async function Calendar({ searchParams }: { searchParams: Promise<Search> }) {
  const q = await searchParams;
  const view: View = q.view === 'week' || q.view === 'day' ? q.view : 'month';
  const today = new Date().toISOString().slice(0, 10);
  const date = isDate(q.date) ? q.date : today;
  const type = q.type === 'campaigns' || q.type === 'tasks' ? q.type : '';
  const [{ businesses, campaigns, tasks }, { role }, { active }] = await Promise.all([loadInsights(), getSessionContext(), getBusinessContext()]);
  const business = q.business ?? '';
  const href = (o: Search) => `/calendar?${new URLSearchParams({ view, date, business, type, ...o })}`;
  const events = [
    ...(type === 'tasks' ? [] : campaigns.flatMap((c) => ([['Starts', c.start_date], ['Ends', c.end_date]] as const).map(([what, on]) => ({ ...c, kind: 'campaigns' as const, what, on })))),
    ...(type === 'campaigns' ? [] : tasks.map((t) => ({ ...t, kind: 'tasks' as const, what: t.status === 'done' ? 'Done' : 'Due', on: t.due_date }))),
  ].filter((e) => !business || e.business_id === business);
  const days = calendarDays(view, date);
  const shown = events.filter((e) => e.on && days.includes(e.on)).length;
  const names = new Map(businesses.map((b) => [b.id, b.name]));
  return (
    <>
      <PageHeader title="Marketing Calendar" description={`${view === 'month' ? date.slice(0, 7) : view === 'week' ? `${days[0]} to ${days[6]}` : date}. Dates use UTC.`} />
      <form key={href({})} className="mb-3 flex flex-wrap gap-2">
        <select name="view" aria-label="View" defaultValue={view} className={box}><option value="month">Month</option><option value="week">Week</option><option value="day">Day</option></select>
        <input name="date" type="date" aria-label="Date" defaultValue={date} className={box} />
        <select name="business" aria-label="Business" defaultValue={business} className={box}><option value="">All businesses</option>{businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
        <select name="type" aria-label="Type" defaultValue={type} className={box}><option value="">Campaigns and tasks</option><option value="campaigns">Campaigns</option><option value="tasks">Tasks</option></select>
        <Button size="sm" variant="outline">Apply</Button>
      </form>
      <div className="mb-3 flex flex-wrap gap-2">
        <Button asChild size="sm" variant="ghost"><Link href={href({ date: shift(view, date, -1) })}>Previous</Link></Button>
        <Button asChild size="sm" variant="ghost"><Link href={href({ date: today })}>Today</Link></Button>
        <Button asChild size="sm" variant="ghost"><Link href={href({ date: shift(view, date, 1) })}>Next</Link></Button>
        {role !== 'viewer' && active && (['campaigns', 'tasks'] as const).map((k) => (
          <Button asChild size="sm" key={k}><Link href={`/${k}/new?date=${date}`}>New {k.slice(0, -1)} for {active.name}</Link></Button>
        ))}
      </div>
      {shown === 0 && <p className="mb-3 text-sm text-muted-foreground">No dated items in this period for these filters.</p>}
      <p className="mb-2 text-xs text-muted-foreground">Solid border: campaign. Dashed border: task. Opening an item makes its business active.</p>
      <ol className={`grid gap-1 ${view === 'day' ? '' : 'md:grid-cols-7'}`}>
        {days.map((day) => {
          const list = events.filter((e) => e.on === day);
          const running = view === 'day' && type !== 'tasks' ? campaigns.filter((c) => (!business || c.business_id === business) && c.start_date && c.end_date && c.start_date < day && c.end_date > day) : [];
          return (
            <li key={day} className={`min-w-0 rounded-md border p-2 ${list.length || view !== 'month' ? '' : 'hidden md:block'} ${view === 'month' && day.slice(0, 7) !== date.slice(0, 7) ? 'opacity-50' : ''}`}>
              <Link href={href({ view: 'day', date: day })} className={`text-xs ${day === today ? 'font-bold underline' : ''}`}>
                {new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })}
              </Link>
              {list.map((e) => (
                <form key={`${e.id}-${e.what}`} action={openEvent.bind(null, e.business_id, e.kind, e.id)}>
                  <button className={`mt-1 w-full break-words rounded border px-1 py-0.5 text-left text-xs ${e.kind === 'tasks' ? 'border-dashed' : 'border-primary bg-muted'}`}>
                    {e.what}: {e.name}{view === 'day' ? ` (${names.get(e.business_id)}, ${e.status.replace('_', ' ')})` : ''}
                  </button>
                </form>
              ))}
              {running.length > 0 && <p className="mt-2 text-sm">Also running: {running.map((c) => c.name).join(', ')}</p>}
            </li>
          );
        })}
      </ol>
    </>
  );
}
