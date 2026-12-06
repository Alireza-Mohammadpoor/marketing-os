'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getSessionContext } from '@/lib/auth/context';
import { getBusinessContext } from '@/lib/business/context';
import { createClient } from '@/lib/supabase/server';
import type { ActionState } from '@/lib/types';
import { convert } from '../strategist/actions';

export async function act(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const [{ workspace, role }, { businesses }] = await Promise.all([getSessionContext(), getBusinessContext()]);
  if (!workspace || !role || role === 'viewer') return { error: 'You have read-only access.' };
  const intent = z.enum(['accepted', 'rejected', 'convert']).safeParse(form.get('intent'));
  if (!intent.success || !z.string().uuid().safeParse(id).success) return { error: 'Invalid request.' };
  const db = await createClient();
  // Only recommendations of this workspace's current businesses can be changed.
  const allowed = businesses.map((b) => b.id);
  const { data: rec } = await db.from('ai_recommendations').select('id').eq('id', id).eq('workspace_id', workspace.id).in('business_id', allowed).maybeSingle();
  if (!rec) return { error: 'This recommendation is not available.' };
  if (intent.data === 'convert') {
    try { await convert(id, form); } catch { return { error: 'Could not create the record. Check the date, then reload to see the current status.' }; }
    return { message: 'Record created.' };
  }
  // The status condition stops stale tabs from overwriting a decision.
  const { data, error } = await db.from('ai_recommendations').update({ status: intent.data }).eq('id', id).eq('workspace_id', workspace.id).eq('status', 'pending').select('id');
  revalidatePath('/decisions');
  revalidatePath('/strategist');
  if (error || !data.length) return { error: 'Not saved. It may already have been decided.' };
  return { message: `Recommendation ${intent.data}.` };
}
