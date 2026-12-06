import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { getSessionContext } from '@/lib/auth/context';
import { getBusinessContext } from '@/lib/business/context';
import { createClient } from '@/lib/supabase/server';
import type { Recommendation, Report } from '@/lib/ai/report';
import { convert, decide } from './actions';
import { Generator } from './generator';

export const maxDuration = 60;
type Rec = Recommendation & { id: string; status: string };
const box = 'w-full rounded-md border border-input bg-background px-2 py-1 text-sm';

export default async function Strategist() {
  const [{ role }, { active }] = await Promise.all([getSessionContext(), getBusinessContext()]);
  if (!active) return <><PageHeader title="AI Strategist" /><p>Add a business first.</p></>;
  const { data, error } = await (await createClient()).from('ai_reports').select('id,kind,content,created_at,ai_recommendations(*)').eq('business_id', active.id).order('created_at', { ascending: false }).limit(10);
  const edit = role !== 'viewer';
  return (
    <>
      <PageHeader title="AI Strategist" description={`${active.name}. Change business in the sidebar.`} />
      {edit && <Generator key={active.id} businessId={active.id} />}
      {error ? <p role="alert">Could not load saved reports. Check that the AI migration has been run.</p> : data.length === 0 ? <p className="text-sm">No saved reports.</p> : data.map((r) => {
        const c = r.content as Report;
        return (
          <details key={r.id} className="mb-3 rounded-lg border p-3">
            <summary className="font-medium">{r.kind}, {r.created_at.slice(0, 16).replace('T', ' ')} UTC</summary>
            <p className="my-2 text-xs">All of this is AI output. Check stated facts against your records.</p>
            {([['Stated facts', c.facts], ['Interpretations', c.interpretations], ['Missing information and questions', c.missing_information]] as const).map(([h, items]) => (
              <section key={h} className="mb-3 text-sm"><h3 className="font-medium">{h}</h3><ul className="list-disc pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul></section>
            ))}
            {c.sections.map((s, i) => <section key={i} className="mb-3 text-sm"><h3 className="font-medium">{s.title}</h3><p className="whitespace-pre-wrap">{s.body}</p></section>)}
            <h3 className="font-medium">Recommendations</h3>
            {(r.ai_recommendations as Rec[]).map((x) => (
              <div key={`${x.id}-${x.status}`} className="mt-2 space-y-2 rounded-md border p-2 text-sm">
                <p>{x.type}, {x.priority} priority, {x.status}. Why: {x.rationale}</p>
                <form action={decide.bind(null, x.id)} className="space-y-2">
                  <fieldset disabled={!edit || x.status === 'converted'} className="space-y-2">
                    <input name="title" aria-label="Title" required maxLength={160} defaultValue={x.title} className={box} />
                    <textarea name="detail" aria-label="Detail" maxLength={3000} defaultValue={x.detail} className={box} />
                    {edit && x.status !== 'converted' && <div className="flex gap-2">{([['accepted', 'Save and accept'], ['rejected', 'Reject'], ['pending', 'Save as pending']] as const).map(([v, text]) => <Button key={v} size="sm" variant="outline" name="status" value={v}>{text}</Button>)}</div>}
                  </fieldset>
                </form>
                {edit && x.status === 'accepted' && (
                  <form action={convert.bind(null, x.id)} className="flex flex-wrap items-center gap-2">
                    <label>{x.type === 'task' ? 'Due date' : 'Start date'} (optional, shows on calendar) <input type="date" name="date" className={box} /></label>
                    <Button size="sm">Create {x.type} from saved text</Button>
                  </form>
                )}
              </div>
            ))}
          </details>
        );
      })}
    </>
  );
}
