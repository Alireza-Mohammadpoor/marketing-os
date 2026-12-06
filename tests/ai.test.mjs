import test from 'node:test';
import assert from 'node:assert/strict';
import { parseReport, providerMessage } from '../src/lib/ai/report.ts';
const ok = { facts: [], interpretations: [], missing_information: [], sections: [], recommendations: [] };
test('accepts fenced valid JSON', () => assert.deepEqual(parseReport('```json\n' + JSON.stringify(ok) + '\n```'), ok));
test('rejects non-JSON, missing fields and bad types', () => { for (const t of ['hi', 'null', '{}', JSON.stringify({ ...ok, recommendations: [{ type: 'email' }] })]) assert.throws(() => parseReport(t)); });
test('maps provider errors', () => { assert.match(providerMessage(401), /key/); assert.match(providerMessage(429), /limit/); assert.match(providerMessage(500), /500/); });
