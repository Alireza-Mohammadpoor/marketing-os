import Link from 'next/link';
import { getBusinessContext } from '@/lib/business/context';
import { getSessionContext } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { setActive } from './actions';
import { ArchiveButton } from './archive-button';

export default async function Businesses({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const archived = (await searchParams).view === 'archived';
  const { workspace, role } = await getSessionContext();
  const base = (await createClient()).from('businesses').select('id, name, industry').eq('workspace_id', workspace!.id);
  const { data, error } = await (archived ? base.not('archived_at', 'is', null) : base.is('archived_at', null)).order('name');
  if (error) throw new Error('Could not load businesses');
  const active = (await getBusinessContext()).active?.id;
  return (
    <>
      <PageHeader title={archived ? 'Archived businesses' : 'Businesses'} />
      <div className="mb-4 flex gap-2">
        {role !== 'viewer' && <Button asChild size="sm"><Link href="/businesses/new">Add business</Link></Button>}
        <Button asChild size="sm" variant="ghost"><Link href={archived ? '/businesses' : '/businesses?view=archived'}>{archived ? 'Show current' : 'Show archived'}</Link></Button>
      </div>
      {data.length === 0 ? <p className="text-sm text-muted-foreground">No {archived ? 'archived ' : ''}businesses.</p> : (
        <ul className="divide-y rounded-lg border">
          {data.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-2 p-3">
              <Link href={`/businesses/${b.id}`} className="min-w-0 flex-1"><span className="font-medium">{b.name}</span> <span className="text-sm text-muted-foreground">{b.industry}</span></Link>
              {!archived && (active === b.id ? <span className="text-sm">Active</span> : <form action={setActive.bind(null, b.id)}><Button size="sm" variant="ghost">Set active</Button></form>)}
              {(role === 'owner' || role === 'admin') && <ArchiveButton id={b.id} archived={archived} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
