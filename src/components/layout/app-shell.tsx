'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { setActive } from '@/app/(app)/businesses/actions';
import type { BusinessOption } from '@/lib/business/active';
import { signOut } from '@/app/(auth)/actions';
import { Button } from '@/components/ui/button';
import { NAV_ITEMS } from '@/lib/nav';
import { cn } from '@/lib/utils';

type Props = { workspaceName: string; userLabel: string; businesses: BusinessOption[]; activeId: string; children: React.ReactNode };

function SidebarContent({ workspaceName, userLabel, businesses, activeId }: Omit<Props, 'children'>) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 py-4">
        <p className="text-sm font-semibold tracking-tight">Marketing OS</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground" title={workspaceName}>
          {workspaceName}
        </p>
        {businesses.length > 0 && (
          <select aria-label="Active business" value={activeId} onChange={(e) => void setActive(e.target.value)}
            className="mt-3 w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm">
            {businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2" aria-label="Main">
        {NAV_ITEMS.map(({ label, href, icon: Icon, phase }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          const base = 'flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm';
          if (phase) {
            return (
              <span key={href} aria-disabled="true" className={cn(base, 'cursor-not-allowed text-muted-foreground/70')}>
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="flex-1 truncate">{label}</span>
                <span className="text-xs">{phase}</span>
              </span>
            );
          }
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(base, active ? 'bg-accent font-medium text-accent-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground')}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-3">
        <p className="mb-2 truncate text-xs text-muted-foreground" title={userLabel}>
          {userLabel}
        </p>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="sm" className="w-full justify-start">
            <LogOut aria-hidden /> Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}

export function AppShell({ children, ...sidebar }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen border-r bg-card lg:block">
        <SidebarContent {...sidebar} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex items-center gap-2 border-b px-4 py-2 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu aria-hidden />
          </Button>
          <span className="text-sm font-semibold">Marketing OS</span>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-black/40" aria-label="Close navigation" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r bg-card">
            <Button variant="ghost" size="icon" className="absolute right-2 top-3" onClick={() => setOpen(false)} aria-label="Close navigation">
              <X aria-hidden />
            </Button>
            <SidebarContent {...sidebar} />
          </aside>
        </div>
      ) : null}
    </div>
  );
}
