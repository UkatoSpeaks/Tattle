// Run: pnpm --filter @doorman/web test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allowRequest } from './spam/rate-limit.ts';
import { detailsSchema, joinSchema } from './waitlist-schema.ts';

test('join: normalises email; empty source becomes null', () => {
	const r = joinSchema.parse({ email: '  Priya@Example.COM ', source: '' });
	assert.equal(r.email, 'priya@example.com');
	assert.equal(r.source, null);
});

test('join: rejects missing and malformed email', () => {
	assert.equal(joinSchema.safeParse({ email: null }).success, false);
	assert.equal(joinSchema.safeParse({ email: '   ' }).success, false);
	assert.equal(joinSchema.safeParse({ email: 'not-an-email' }).success, false);
});

test('details: every answer optional, but values must be known options and id a uuid', () => {
	const id = '3f1c2a8e-1b2c-4d5e-8f90-123456789abc';
	assert.deepEqual(
		detailsSchema.parse({ id, name: ' ', sitesManaged: null, chargesMaintenance: undefined }),
		{
			id,
			name: null,
			sitesManaged: null,
			chargesMaintenance: null
		}
	);
	assert.equal(detailsSchema.parse({ id, sitesManaged: '4-10' }).sitesManaged, '4-10');
	assert.equal(detailsSchema.safeParse({ id, sitesManaged: '50' }).success, false);
	assert.equal(detailsSchema.safeParse({ id: 'nope' }).success, false);
});

test('rate limit allows `limit` hits per window, then blocks, then frees up', () => {
	const t = 1_000_000;
	for (let i = 0; i < 3; i++) assert.equal(allowRequest('ip-a', 3, 1000, t + i), true);
	assert.equal(allowRequest('ip-a', 3, 1000, t + 10), false);
	assert.equal(allowRequest('ip-b', 3, 1000, t + 10), true); // other keys unaffected
	assert.equal(allowRequest('ip-a', 3, 1000, t + 2000), true); // window passed
});
