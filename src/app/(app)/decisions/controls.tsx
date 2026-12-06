'use client';
import { startTransition, useActionState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { act } from './actions';

export function DecisionControls({ id, type, status }: { id: string; type: 'task' | 'campaign'; status: string }) {
  const [state, action, pending] = useActionState(act.bind(null, id), {});
  const send = (data: FormData) => startTransition(() => action(data));
  const choose = (intent: string) => { const d = new FormData(); d.set('intent', intent); send(d); };
  const label = type === 'task' ? 'Task' : 'Campaign';
  return (
    <div className="space-y-2">
      {status === 'pending' && <div className="flex gap-2">
        <Button size="sm" disabled={pending} onClick={() => choose('accepted')}>Accept</Button>
        <Button size="sm" variant="outline" disabled={pending} onClick={() => { if (confirm('Reject this recommendation?')) choose('rejected'); }}>Reject</Button>
      </div>}
      {status === 'accepted' && <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); send(new FormData(e.currentTarget)); }}>
        <input type="hidden" name="intent" value="convert" />
        <label className="text-xs">{type === 'task' ? 'Due date' : 'Start date'} (optional)<input type="date" name="date" className="block rounded-md border border-input bg-background px-2 py-1.5 text-sm" /></label>
        <Button size="sm" disabled={pending}>{pending ? 'Creating…' : `Convert to ${label}`}</Button>
      </form>}
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.message ? <p role="status" className="text-sm">{state.message}</p> : null}
    </div>
  );
}
