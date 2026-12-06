import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth/auth-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-4 text-base font-semibold">Sign in to your workspace</h1>
      <AuthForm mode="login" />
    </>
  );
}
