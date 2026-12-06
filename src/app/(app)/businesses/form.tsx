'use client';
import { startTransition, useActionState } from 'react';
import { saveBusiness } from './actions';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TEXT_FIELDS, label } from '@/lib/business/fields';

export function BusinessForm({ id, values = {}, readOnly }: { id: string | null; values?: Record<string, unknown>; readOnly?: boolean }) {
  const [state, action, pending] = useActionState(saveBusiness.bind(null, id), {});
  const val = (k: string) => String(values[k] ?? '');
  const box = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm';
  return (
    // onSubmit keeps typed values when the server rejects the input
    <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }}>
      <fieldset disabled={readOnly || pending} className="space-y-4">
        <label className="block text-sm font-medium">Name<Input name="name" required maxLength={120} defaultValue={val('name')} /></label>
        {TEXT_FIELDS.map((k) => (
          <label key={k} className="block text-sm font-medium">{label(k)}<textarea name={k} rows={2} maxLength={3000} defaultValue={val(k)} className={box} /></label>
        ))}
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-medium">Marketing budget<Input name="budget" inputMode="decimal" defaultValue={val('budget')} /></label>
          <label className="text-sm font-medium">Currency<Input name="currency" maxLength={3} placeholder="USD" defaultValue={val('currency')} /></label>
          <label className="text-sm font-medium">Budget period
            <select name="budget_period" defaultValue={val('budget_period')} className={box}><option value="">Not set</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="yearly">Yearly</option></select>
          </label>
        </div>
        {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
        {state.message ? <Alert>{state.message}</Alert> : null}
        {readOnly ? null : <Button type="submit">{pending ? 'Saving…' : 'Save business'}</Button>}
      </fieldset>
    </form>
  );
}
