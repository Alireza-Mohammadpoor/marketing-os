import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFilters } from '../src/lib/decisions/filters.ts';
test('defaults to the active business, no other filters', () => assert.deepEqual(parseFilters({}), { scope: 'active', type: '', priority: '', status: '', page: 1 }));
test('keeps valid values and rejects unknown ones', () => { const f = parseFilters({ scope: 'all', type: 'x', status: ['pending'], priority: 'high', page: '-2' }); assert.deepEqual(f, { scope: 'all', type: '', priority: 'high', status: '', page: 1 }); });
