import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/auth/context';
import { PageHeader } from '@/components/ui/page-header';
import { BusinessForm } from '../form';
export default async function NewBusiness() {
  if ((await getSessionContext()).role === 'viewer') redirect('/businesses');
  return <><PageHeader title="Add business" /><BusinessForm id={null} /></>;
}
