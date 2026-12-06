'use client';
import { startTransition, useActionState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { label } from '@/lib/business/fields';
import type { Field } from '@/lib/records/config';
import { archiveRecord, saveRecord } from './actions';

type Props = { kind: string; businessId: string; id: string | null; fields: Field[]; values: Record<string, unknown>;
  campaigns: { id: string; name: string }[]; userId: string; readOnly: boolean };

export function RecordForm({ kind, businessId, id, fields, values, campaigns, userId, readOnly }: Props) {
  const [state, action, pending] = useActionState(saveRecord.bind(null, kind, businessId, id), {});
  const val = (k: string) => String(values[k] ?? '');
  const box = 'block w-full rounded-md border border-input bg-background px-3 py-2 text-sm';
  const control = ({ key, type, options }: Field) => {
    if (type === 'area') return <textarea name={key} rows={3} maxLength={3000} defaultValue={val(key)} className={box} />;
    if (type === 'select' || type === 'campaign' || type === 'assignee') {
      const other = val(key) && val(key) !== userId ? [{ id: val(key), name: 'Another member' }] : [];
      const list = type === 'select' ? options!.map((o) => ({ id: o, name: label(o) }))
        : type === 'campaign' ? campaigns : [{ id: userId, name: 'Me' }, ...other];
      return (
        <select name={key} defaultValue={val(key) || options?.[0] || ''} className={box}>
          {type !== 'select' && <option value="">None</option>}
          {list.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      );
    }
    return <Input name={key} type={type === 'money' ? 'text' : type} inputMode={type === 'money' ? 'decimal' : undefined} maxLength={3000} defaultValue={val(key)} />;
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }}>
      <fieldset disabled={readOnly || pending} className="space-y-4">
        <label className="block text-sm font-medium">Name<Input name="name" required maxLength={160} defaultValue={val('name')} /></label>
        {fields.map((x) => <label key={x.key} className="block text-sm font-medium">{label(x.key.replace(/_id$/, ''))}{control(x)}</label>)}
        {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
        {state.message ? <Alert>{state.message}</Alert> : null}
        {readOnly ? null : <Button type="submit">{pending ? 'Saving…' : 'Save'}</Button>}
      </fieldset>
    </form>
  );
}

export function RecordArchive({ kind, id, archived }: { kind: string; id: string; archived: boolean }) {
  const verb = archived ? 'Restore' : 'Archive';
  return <Button size="sm" variant="outline" onClick={async () => { if (confirm(`${verb} this record?`)) await archiveRecord(kind, id, !archived); }}>{verb}</Button>;
}
