// Dates are YYYY-MM-DD strings, calculated in UTC. Weeks start on Monday.
export type View = 'month' | 'week' | 'day';
const iso = (d: Date) => d.toISOString().slice(0, 10);
const parse = (s: string) => new Date(`${s}T00:00:00Z`);
export const isDate = (s?: string): s is string => !!s && /^(19|20)\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(parse(s).getTime()) && iso(parse(s)) === s;
export const addDays = (s: string, n: number) => { const d = parse(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const monday = (s: string) => addDays(s, -((parse(s).getUTCDay() + 6) % 7));
export function shift(view: View, s: string, step: 1 | -1) {
  if (view !== 'month') return addDays(s, step * (view === 'week' ? 7 : 1));
  const d = parse(s); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + step); return iso(d);
}
export function calendarDays(view: View, s: string): string[] {
  if (view === 'day') return [s];
  let start = monday(view === 'month' ? `${s.slice(0, 7)}-01` : s);
  const end = view === 'week' ? addDays(start, 6) : addDays(monday(addDays(shift('month', s, 1), -1)), 6);
  const days: string[] = [];
  for (; start <= end; start = addDays(start, 1)) days.push(start);
  return days;
}
export const inRange = (v: string | null | undefined, from: string, to: string) => !!v && v.slice(0, 10) >= from && v.slice(0, 10) <= to;
export function countBy<T>(rows: T[], key: (r: T) => string | null | undefined): [string, number][] {
  const m = new Map<string, number>();
  for (const r of rows) { const k = key(r); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
  return [...m].sort(([a], [b]) => a.localeCompare(b));
}
export const isOverdue = (t: { status: string; due_date: string | null }, today: string) => t.status !== 'done' && !!t.due_date && t.due_date < today;
/** null means unavailable (no closed leads), which is different from 0%. */
export function winRate(leads: { status: string }[]): number | null {
  const won = leads.filter((l) => l.status === 'won').length;
  const closed = won + leads.filter((l) => l.status === 'lost').length;
  return closed ? (won / closed) * 100 : null;
}
/** Totals per currency in cents. Different currencies are never added together. */
export function budgets(rows: { currency: string | null; budget: number | null; spend: number | null }[]) {
  const out: Record<string, { budget: number | null; spend: number | null; missingBudget: number; missingSpend: number }> = {};
  for (const r of rows) {
    const t = (out[r.currency ?? 'Currency not set'] ??= { budget: null, spend: null, missingBudget: 0, missingSpend: 0 });
    for (const k of ['budget', 'spend'] as const) {
      if (r[k] === null) t[k === 'budget' ? 'missingBudget' : 'missingSpend']++;
      else t[k] = (Math.round((t[k] ?? 0) * 100) + Math.round(Number(r[k]) * 100)) / 100;
    }
  }
  return out;
}
