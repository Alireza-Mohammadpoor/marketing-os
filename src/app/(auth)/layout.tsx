export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center text-lg font-semibold tracking-tight">Marketing OS</p>
        <div className="rounded-lg border bg-card p-6">{children}</div>
      </div>
    </main>
  );
}
