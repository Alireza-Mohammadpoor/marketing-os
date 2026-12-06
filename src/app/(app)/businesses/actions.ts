'use server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getSessionContext } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/server';
import { TEXT_FIELDS } from '@/lib/business/fields';
import type { ActionState } from '@/lib/types';

const optional = z.string().trim().max(3000, 'Each field is limited to 3000 characters.').transform((v) => v || null);
const schema = z.object({
  name: z.string().trim().min(1, 'Enter a business name.').max(120),
  ...(Object.fromEntries(TEXT_FIELDS.map((k) => [k, optional])) as Record<(typeof TEXT_FIELDS)[number], typeof optional>),
  budget: z.string().trim().regex(/^(\d{1,12}(\.\d{1,2})?)?$/, 'Enter a valid budget.').transform((v) => v || null),
  currency: z.string().trim().toUpperCase().regex(/^([A-Z]{3})?$/, 'Use a 3-letter currency code.').transform((v) => v || null),
  budget_period: z.enum(['', 'monthly', 'quarterly', 'yearly']).transform((v) => v || null),
});

export async function saveBusiness(id: string | null, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { workspace, role } = await getSessionContext();
  if (!workspace || !role || role === 'viewer') return { error: 'You have read-only access.' };
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const db = await createClient();
  const query = id
    ? db.from('businesses').update(parsed.data).eq('id', id).eq('workspace_id', workspace.id)
    : db.from('businesses').insert({ ...parsed.data, workspace_id: workspace.id });
  const { data, error } = await query.select('id').maybeSingle();
  if (error || !data) return { error: 'Could not save the business. Try again.' };
  revalidatePath('/', 'layout');
  if (!id) redirect('/businesses');
  return { message: 'Changes saved.' };
}

export async function setArchived(id: string, archived: boolean) {
  const { workspace, role } = await getSessionContext();
  if (!workspace || (role !== 'owner' && role !== 'admin')) throw new Error('Not allowed');
  const db = await createClient();
  const { error } = await db.from('businesses').update({ archived_at: archived ? new Date().toISOString() : null }).eq('id', id).eq('workspace_id', workspace.id);
  if (error) throw new Error('Update failed');
  revalidatePath('/', 'layout');
}

export async function setActive(id: string) {
  const { workspace } = await getSessionContext();
  const businessId = z.string().uuid().parse(id);
  const { data } = await (await createClient()).from('businesses').select('id')
    .eq('id', businessId).eq('workspace_id', workspace?.id ?? '').is('archived_at', null).maybeSingle();
  if (!data) throw new Error('Business not available');
  (await cookies()).set('active_business', businessId, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' });
  revalidatePath('/', 'layout');
}
