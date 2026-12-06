'use client';
import { startTransition, useActionState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { generate } from './actions';
export function Generator({ businessId }: { businessId: string }) {
  const [state, action, pending] = useActionState(generate.bind(null, businessId), {});
  const box = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm';
  return (
    <form className="mb-6 space-y-3" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); startTransition(() => action(d)); }}>
      <select name="kind" aria-label="Report type" className={box}><option value="strategy">Marketing strategy</option><option value="campaigns">Campaign ideas</option><option value="content">Content plan</option><option value="leads">Lead analysis</option></select>
      <textarea name="request" aria-label="Request" rows={3} maxLength={1500} className={box} placeholder="Optional: objective, audience, budget, channels, duration" />
      <p className="text-xs text-muted-foreground">Sends this business’s profile, campaigns, task titles, lead counts and your request to GapGPT. Lead names, contacts and notes are not read; remove personal data from other text.</p>
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}{state.message ? <Alert>{state.message}</Alert> : null}
      <Button type="submit" disabled={pending}>{pending ? 'Generating…' : 'Generate'}</Button>
    </form>
  );
}
