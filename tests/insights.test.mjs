import test from 'node:test';
import assert from 'node:assert/strict';
import { budgets, calendarDays, isDate, shift, winRate } from '../src/lib/insights/calc.ts';
test('month grid covers whole Monday weeks', () => { const d = calendarDays('month', '2026-11-15'); assert.deepEqual([d[0], d.at(-1), d.length], ['2026-10-26', '2026-12-06', 42]); });
test('navigation and date validation', () => { assert.equal(shift('month', '2026-01-31', 1), '2026-02-01'); assert.equal(isDate('2026-02-30'), false); assert.equal(isDate('2026-99-99'), false); });
test('win rate is unavailable, not zero, without closed leads', () => { assert.equal(winRate([{ status: 'new' }]), null); assert.equal(winRate([{ status: 'lost' }]), 0); });
test('budgets keep currencies apart and missing is not zero', () => { const r = budgets([{ currency: 'USD', budget: 0.1, spend: null }, { currency: 'USD', budget: 0.2, spend: null }, { currency: 'EUR', budget: 5, spend: 0 }]); assert.equal(r.USD.budget, 0.3); assert.equal(r.USD.spend, null); assert.equal(r.EUR.spend, 0); });
