import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { getSessionContext } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/server';
import { resolveActive } from './active';

export const getBusinessContext = cache(async () => {
  const { workspace } = await getSessionContext();
  if (!workspace) return { businesses: [], active: null, failed: false };
  const { data, error } = await (await createClient()).from('businesses').select('id, name')
    .eq('workspace_id', workspace.id).is('archived_at', null).order('name');
  const businesses = data ?? [];
  // failed is reported, not thrown, so a missing migration does not lock users out of the app
  return { businesses, active: resolveActive(businesses, (await cookies()).get('active_business')?.value), failed: Boolean(error) };
});
