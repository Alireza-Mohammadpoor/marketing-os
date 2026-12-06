'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { setActive } from '../businesses/actions';
/** Record pages show the active business only, so switch (validated) before opening. */
export async function openEvent(businessId: string, kind: 'campaigns' | 'tasks', id: string) {
  const path = `/${z.enum(['campaigns', 'tasks']).parse(kind)}/${z.string().uuid().parse(id)}`;
  await setActive(businessId);
  redirect(path);
}
