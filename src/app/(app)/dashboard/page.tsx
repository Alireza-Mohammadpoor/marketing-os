import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import Link from 'next/link';
import { getBusinessContext } from '@/lib/business/context';
import { getSessionContext } from '@/lib/auth/context';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const { workspace, role } = await getSessionContext();

  const { businesses, active, failed } = await getBusinessContext();

  return (
    <>
      <PageHeader title="Dashboard" description="Portfolio overview across your businesses." />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
            <CardDescription>Where your businesses and data live.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm">
            <p className="font-medium">{workspace?.name}</p>
            <p className="text-muted-foreground">Your role: {role}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Businesses</CardTitle>
            <CardDescription>{failed ? 'Could not load businesses.' : `${businesses.length} current`}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm">
            {failed ? <p>Check that the businesses migration has been run, then reload.</p> : active ? (
              <p>Active: <Link className="font-medium underline" href={`/businesses/${active.id}`}>{active.name}</Link></p>
            ) : <Link className="underline" href="/businesses">Go to businesses</Link>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
