import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { getSessionContext } from '@/lib/auth/context';
import { label } from '@/lib/business/fields';
import { getBusinessContext } from '@/lib/business/context';
import { KINDS, isKind } from '@/lib/records/config';
import { createClient } from '@/lib/supabase/server';
import { RecordArchive } from './controls';

type Props = { params: Promise<{ kind: string }>; searchParams: Promise<{ q?: string; status?: string; view?: string }> };

export default async function Records({ params, searchParams }: Props) {
  const { kind } = await params;
  if (!isKind(kind)) notFound();
  const { q = '', status = '', view } = await searchParams;
  const { role } = await getSessionContext();
  const { active } = await getBusinessContext();
  const config = KINDS[kind];
  if (!active) return <><PageHeader title={config.title} /><Link className="underline" href="/businesses">Add or restore a business first</Link></>;
  const archived = view === 'archived';
  let query = (await createClient()).from(kind).select('*').eq('business_id', active.id);
  query = archived ? query.not('archived_at', 'is', null) : query.is('archived_at', null);
  if (status) query = query.eq('status', status);
  if (q) query = query.ilike('name', `%${q.replace(/[\\%_]/g, '\\$&')}%`);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(200);
  if (error) throw new Error('Could not load records');
  const today = new Date().toISOString().slice(0, 10);
  const statuses = config.fields.find((x) => x.key === 'status')?.options ?? [];
  return (
    <>
      <PageHeader title={config.title} description={`${active.name}. Shows up to 200 records.`} />
      <form key={`${kind}-${q}-${status}-${view}`} className="mb-4 flex flex-wrap gap-2">
        <Input name="q" aria-label="Search by name" placeholder="Search by name" defaultValue={q} className="w-48" />
        <select name="status" aria-label="Status" defaultValue={status} className="rounded-md border border-input bg-background px-2 text-sm">
          <option value="">All statuses</option>{statuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        {archived && <input type="hidden" name="view" value="archived" />}
        <Button size="sm" variant="outline">Filter</Button>
        <Button asChild size="sm" variant="ghost"><Link href={archived ? `/${kind}` : `/${kind}?view=archived`}>{archived ? 'Show current' : 'Show archived'}</Link></Button>
        {role !== 'viewer' && <Button asChild size="sm"><Link href={`/${kind}/new`}>Add new</Link></Button>}
      </form>
      {data.length === 0 ? <p className="text-sm text-muted-foreground">No matching records.</p> : (
        <ul className="divide-y rounded-lg border">
          {data.map((r) => {
            const due: string | null = r[config.due];
            const overdue = due !== null && due < today && !config.closed.includes(r.status);
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-2 p-3">
                <Link href={`/${kind}/${r.id}`} className="min-w-0 flex-1 font-medium">{r.name}</Link>
                <span className="text-sm text-muted-foreground">{label(r.status)}{due ? `, ${due}` : ''}</span>
                {overdue && <span className="text-sm text-destructive">Overdue</span>}
                {(role === 'owner' || role === 'admin') && <RecordArchive kind={kind} id={r.id} archived={archived} />}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
