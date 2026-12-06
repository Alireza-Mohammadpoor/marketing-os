'use client';
import { setArchived } from './actions';
import { Button } from '@/components/ui/button';
export function ArchiveButton({ id, archived }: { id: string; archived: boolean }) {
  const verb = archived ? 'Restore' : 'Archive';
  return <Button size="sm" variant="outline" onClick={async () => { if (confirm(`${verb} this business?`)) await setArchived(id, !archived); }}>{verb}</Button>;
}
