import 'server-only';
import { getSessionContext } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/server';

type Base = { id: string; business_id: string; name: string; status: string; created_at: string };
export type Campaign = Base & { start_date: string | null; end_date: string | null; budget: number | null; spend: number | null };
export type Task = Base & { priority: string; due_date: string | null; completed_at?: string | null };
export type Lead = Base;
export type Business = { id: string; name: string; currency: string | null };

/** Current (not archived) records of the signed-in user's workspace. RLS applies. */
export async function loadInsights() {
  const { workspace } = await getSessionContext();
  if (!workspace) throw new Error('No workspace');
  const db = await createClient();
  async function all<T>(table: string, columns: string): Promise<T[]> {
    const rows: T[] = [];
    for (;;) { // page through results so totals are never silently truncated
      const { data, error, count } = await db.from(table).select(columns, { count: 'exact' })
        .eq('workspace_id', workspace!.id).is('archived_at', null).order('id').range(rows.length, rows.length + 999);
      if (error) { console.error('[insights]', table, error.code, error.message); throw new Error('Could not load data'); }
      rows.push(...(data as T[]));
      if (!data.length || rows.length >= (count ?? 0)) return rows;
    }
  }
  const [businesses, campaigns, tasks, leads] = await Promise.all([
    all<Business>('businesses', 'id,name,currency'), all<Campaign>('campaigns', '*'), all<Task>('tasks', '*'), all<Lead>('leads', 'id,business_id,name,status,created_at'),
  ]);
  const live = new Set(businesses.map((b) => b.id));
  const visible = <T extends Base>(rows: T[]) => rows.filter((r) => live.has(r.business_id));
  return { businesses: businesses.sort((a, b) => a.name.localeCompare(b.name)), campaigns: visible(campaigns), tasks: visible(tasks), leads: visible(leads) };
}
