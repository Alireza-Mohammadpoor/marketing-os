import * as React from 'react';
import { cn } from '@/lib/utils';

type Props = React.HTMLAttributes<HTMLDivElement> & { variant?: 'default' | 'destructive' };

export function Alert({ className, variant = 'default', ...props }: Props) {
  return (
    <div
      role={variant === 'destructive' ? 'alert' : 'status'}
      className={cn(
        'rounded-md border px-3 py-2 text-sm',
        variant === 'destructive' ? 'border-destructive/50 text-destructive' : 'bg-muted text-foreground',
        className,
      )}
      {...props}
    />
  );
}
