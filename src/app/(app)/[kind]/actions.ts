'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getSessionContext } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/server';
import { KINDS, isKind, type Field } from '@/lib/records/config';
import type { ActionState } from '@/lib/types';

const uuid = z.string().uuid();
function rule(field: Field) {
  const s = z.string().trim().max(3000);
  const optional = (check: (v: string) => boolean) => s.refine((v) => !v || check(v), `Check ${field.key.replace(/_/g, ' ')}.`).transform((v) => v || null);
  if (field.type === 'select') return s.refine((v) => field.options!.includes(v), 'Choose a valid option.');
  if (field.type === 'money') return optional((v) => /^\d{1,12}(\.\d{1,2})?$/.test(v));
  if (field.type === 'date') return optional((v) => /^\d{4}-\d{2}-\d{2}$/.test(v));
  if (field.type === 'email') return optional((v) => z.string().email().safeParse(v).success);
  if (field.type === 'campaign' || field.type === 'assignee') return optional((v) => uuid.safeParse(v).success);
  return optional(() => true);
}

export async function saveRecord(kind: string, businessId: string, id: string | null, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { workspace, role } = await getSessionContext();
  if (!workspace || !role || role === 'viewer' || !isKind(kind)) return { error: 'You cannot make this change.' };
  const shape = Object.fromEntries(KINDS[kind].fields.map((x) => [x.key, rule(x)]));
  const parsed = z.object({ ...shape, name: z.string().trim().min(1, 'Enter a name.').max(160) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const db = await createClient();
  const { data: business } = await db.from('businesses').select('id').eq('id', uuid.parse(businessId)).eq('workspace_id', workspace.id).is('archived_at', null).maybeSingle();
  if (!business) return { error: 'This business is not available.' };
  const query = id
    ? db.from(kind).update(parsed.data).eq('id', id).eq('business_id', businessId).eq('workspace_id', workspace.id)
    : db.from(kind).insert({ ...parsed.data, business_id: businessId, workspace_id: workspace.id });
  const { data, error } = await query.select('id').maybeSingle();
  if (error || !data) return { error: error?.code === '23514' ? 'Check the values. An end date cannot be before the start date.' : 'Could not save. Try again.' };
  revalidatePath(`/${kind}`);
  if (!id) redirect(`/${kind}`);
  return { message: 'Changes saved.' };
}

export async function archiveRecord(kind: string, id: string, archived: boolean) {
  const { workspace, role } = await getSessionContext();
  if (!workspace || (role !== 'owner' && role !== 'admin') || !isKind(kind)) throw new Error('Not allowed');
  const { data, error } = await (await createClient()).from(kind).update({ archived_at: archived ? new Date().toISOString() : null })
    .eq('id', uuid.parse(id)).eq('workspace_id', workspace.id).select('id').maybeSingle();
  if (error || !data) throw new Error('Update failed');
  revalidatePath(`/${kind}`);
}
