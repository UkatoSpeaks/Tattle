import assert from 'node:assert/strict';
import { test } from 'node:test';
import { timeAgo } from './time.ts';

test('timeAgo reads naturally at each scale', () => {
	const now = new Date('2026-11-27T12:00:00Z');
	const ago = (ms: number) => timeAgo(new Date(now.getTime() - ms), now);
	assert.equal(ago(20_000), 'just now');
	assert.equal(ago(5 * 60_000), '5 min ago');
	assert.equal(ago(60 * 60_000), '1 hour ago');
	assert.equal(ago(5 * 3_600_000), '5 hours ago');
	assert.equal(ago(30 * 3_600_000), 'yesterday');
	assert.equal(ago(3 * 86_400_000), '3 days ago');
	assert.equal(ago(20 * 86_400_000), '7 Nov');
	assert.equal(
		timeAgo(new Date(now.getTime() + 5000), now),
		'just now',
		'clock skew never shows the future'
	);
});
