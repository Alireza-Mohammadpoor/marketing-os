// Hand-written for Phase 1. Replace with generated types once the schema grows:
//   npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts
export type WorkspaceRole = 'owner' | 'admin' | 'member' | 'viewer';

export type Profile = { id: string; email: string | null; full_name: string | null };
export type Workspace = { id: string; name: string; plan: string };

export type ActionState = { error?: string; message?: string };
