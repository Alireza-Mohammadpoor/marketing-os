import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile, Workspace, WorkspaceRole } from '@/lib/types';

export type SessionContext = {
  userId: string;
  email: string | null;
  profile: Profile | null;
  /** Active workspace. Phase 1: the user's oldest membership. A workspace switcher comes with multi-workspace support. */
  workspace: Workspace | null;
  role: WorkspaceRole | null;
};

/** Loads the signed-in user, profile and active workspace once per request. All reads go through RLS. */
export const getSessionContext = cache(async (): Promise<SessionContext> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [profileRes, memberRes] = await Promise.all([
    supabase.from('profiles').select('id, email, full_name').eq('id', user.id).maybeSingle(),
    supabase
      .from('workspace_members')
      .select('role, workspace:workspaces(id, name, plan)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const member = memberRes.data as { role: WorkspaceRole; workspace: Workspace | Workspace[] | null } | null;
  const raw = member?.workspace ?? null;
  const workspace: Workspace | null = Array.isArray(raw) ? (raw[0] ?? null) : raw;

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: (profileRes.data as Profile | null) ?? null,
    workspace,
    role: member?.role ?? null,
  };
});
