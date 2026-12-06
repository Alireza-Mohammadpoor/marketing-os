import type { Metadata } from 'next';
import { signOut } from '@/app/(auth)/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { getSessionContext } from '@/lib/auth/context';

export const metadata: Metadata = { title: 'Settings' };

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-all text-right font-medium">{value}</dd>
    </div>
  );
}

export default async function SettingsPage() {
  const { profile, email, workspace, role } = await getSessionContext();

  return (
    <>
      <PageHeader title="Settings" description="Your account and workspace. Editing arrives in a later phase." />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>Signed-in user.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="divide-y">
              <Row label="Name" value={profile?.full_name ?? 'Not set'} />
              <Row label="Email" value={email ?? 'Unknown'} />
            </dl>
            <form action={signOut} className="mt-4">
              <Button type="submit" variant="outline">Sign out</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
            <CardDescription>Data is isolated per workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="divide-y">
              <Row label="Name" value={workspace?.name ?? 'Unknown'} />
              <Row label="Your role" value={role ?? 'Unknown'} />
              <Row label="Plan" value={workspace?.plan ?? 'Unknown'} />
            </dl>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
