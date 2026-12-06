import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveActive } from '../src/lib/business/active.ts';
const list = [{ id: '1', name: 'A' }, { id: '2', name: 'B' }];
test('uses a visible saved business', () => assert.equal(resolveActive(list, '2')?.id, '2'));
test('ignores unknown or archived ids', () => assert.equal(resolveActive(list, '9')?.id, '1'));
test('handles no businesses', () => assert.equal(resolveActive([], '1'), null));
