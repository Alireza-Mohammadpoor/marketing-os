export const OPTIONS = { scope: ['active', 'all'], type: ['', 'task', 'campaign'], priority: ['', 'high', 'medium', 'low'], status: ['', 'pending', 'accepted', 'rejected', 'converted'] } as const;
export type Filters = { [K in keyof typeof OPTIONS]: string } & { page: number };
/** URL values are untrusted: anything unknown falls back to the first option. */
export function parseFilters(q: Record<string, unknown>): Filters {
  const pick = (k: keyof typeof OPTIONS) => ((OPTIONS[k] as readonly unknown[]).includes(q[k]) ? (q[k] as string) : OPTIONS[k][0]);
  const page = Number(q.page);
  return { scope: pick('scope'), type: pick('type'), priority: pick('priority'), status: pick('status'), page: Number.isInteger(page) && page > 0 && page <= 10000 ? page : 1 };
}
