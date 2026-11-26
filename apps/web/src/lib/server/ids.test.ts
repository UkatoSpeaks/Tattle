import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newPublicId, newToken } from './ids.ts';

test('public ids and tokens have the right length and only URL-safe characters', () => {
	for (let i = 0; i < 200; i++) {
		assert.match(newPublicId(), /^[A-Za-z0-9_-]{12}$/);
		assert.match(newToken(), /^[A-Za-z0-9_-]{32}$/);
	}
});

test('ids do not repeat across many draws', () => {
	const seen = new Set(Array.from({ length: 5000 }, newPublicId));
	assert.equal(seen.size, 5000);
});

test('every alphabet symbol shows up (no stuck bits)', () => {
	const chars = new Set(Array.from({ length: 300 }, newToken).join(''));
	assert.equal(chars.size, 64);
});
