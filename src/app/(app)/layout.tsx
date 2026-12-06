import { AppShell } from '@/components/layout/app-shell';
import { Alert } from '@/components/ui/alert';
import { getBusinessContext } from '@/lib/business/context';
import { getSessionContext } from '@/lib/auth/context';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getSessionContext();

  if (!ctx.workspace) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-3">
          <Alert variant="destructive">
            Your account has no workspace. This happens if the database migration was applied after you signed up.
            Apply the migration in supabase/migrations, then create a new account (see README, Troubleshooting).
          </Alert>
        </div>
      </main>
    );
  }

  const { businesses, active } = await getBusinessContext();

  return (
    <AppShell businesses={businesses} activeId={active?.id ?? ''} workspaceName={ctx.workspace.name} userLabel={ctx.profile?.full_name ?? ctx.email ?? 'Signed in'}>
      {children}
    </AppShell>
  );
}
