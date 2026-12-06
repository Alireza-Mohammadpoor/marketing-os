import { notFound, redirect } from 'next/navigation';
import { PageHeader } from '@/components/ui/page-header';
import { getSessionContext } from '@/lib/auth/context';
import { getBusinessContext } from '@/lib/business/context';
import { isDate } from '@/lib/insights/calc';
import { KINDS, isKind } from '@/lib/records/config';
import { createClient } from '@/lib/supabase/server';
import { RecordForm } from '../controls';

export default async function RecordPage({ params, searchParams }: { params: Promise<{ kind: string; id: string }>; searchParams: Promise<{ date?: string }> }) {
  const { date } = await searchParams;
  const { kind, id } = await params;
  if (!isKind(kind)) notFound();
  const { role, userId } = await getSessionContext();
  const { active } = await getBusinessContext();
  const isNew = id === 'new';
  if (!active || (isNew && role === 'viewer')) redirect(`/${kind}`);
  const db = await createClient();
  const record = isNew ? null : (await db.from(kind).select('*').eq('id', id).eq('business_id', active.id).maybeSingle()).data;
  if (!isNew && !record) notFound();
  const { data: campaigns, error } = await db.from('campaigns').select('id, name').eq('business_id', active.id).order('name');
  if (error) throw new Error('Could not load campaigns');
  return (
    <>
      <PageHeader title={record?.name ?? 'Add new'} description={`${KINDS[kind].title} for ${active.name}`} />
      <RecordForm key={`${active.id}-${id}`} kind={kind} businessId={active.id} id={isNew ? null : id} fields={KINDS[kind].fields}
        values={record ?? (isDate(date) ? { [kind === 'tasks' ? 'due_date' : kind === 'campaigns' ? 'start_date' : 'follow_up_date']: date } : {})} campaigns={campaigns} userId={userId} readOnly={role === 'viewer'} />
    </>
  );
}
