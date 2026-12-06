import { notFound } from 'next/navigation';
import { getSessionContext } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/ui/page-header';
import { BusinessForm } from '../form';
export default async function Business({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { workspace, role } = await getSessionContext();
  const { data } = await (await createClient()).from('businesses').select('*').eq('id', id).eq('workspace_id', workspace!.id).maybeSingle();
  if (!data) notFound();
  return <><PageHeader title={data.name} /><BusinessForm key={id} id={id} values={data} readOnly={role === 'viewer'} /></>;
}
