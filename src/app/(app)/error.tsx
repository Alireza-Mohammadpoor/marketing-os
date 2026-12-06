'use client';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-md space-y-3">
      <Alert variant="destructive">Something went wrong while loading this page. Try again, and check the server logs if it keeps happening.</Alert>
      <Button variant="outline" onClick={reset}>Try again</Button>
    </div>
  );
}
