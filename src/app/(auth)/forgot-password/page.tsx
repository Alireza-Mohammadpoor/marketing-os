
'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { requestPasswordReset } from '@/app/(auth)/actions';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActionState } from '@/lib/types';

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState<
    ActionState,
    FormData
  >(requestPasswordReset, {});

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-semibold">
          Reset your password
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your account email and we will send you a password
          recovery link.
        </p>
      </div>

      {state.error ? (
        <Alert variant="destructive">{state.error}</Alert>
      ) : null}

      {state.message ? (
        <Alert>{state.message}</Alert>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={pending}
        >
          {pending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : null}
          Send recovery link
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
