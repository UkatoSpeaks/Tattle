import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	constantTimeEqual,
	hashPassword,
	signUnlock,
	verifyPassword,
	verifyUnlock
} from './crypto.ts';
import { expiryFrom, linkStatus, UNLOCK_MAX_MS, unlockExpiry } from './status.ts';

test('password hash verifies the right password only', async () => {
	const stored = await hashPassword('correct horse');
	assert.match(stored, /^pbkdf2\$100000\$[\w-]{22}\$[\w-]{43}$/);
	assert.equal(await verifyPassword('correct horse', stored), true);
	assert.equal(await verifyPassword('correct hors', stored), false);
	assert.equal(await verifyPassword('Correct horse', stored), false);
	assert.equal(await verifyPassword('', stored), false);
	assert.notEqual(stored, await hashPassword('correct horse'), 'salt is random per hash');
});

test('malformed or tampered hashes never verify', async () => {
	const stored = await hashPassword('pw12345678');
	const [s, i, salt, hash] = stored.split('$');
	const flip = (t: string) => (t[0] === 'A' ? 'B' : 'A') + t.slice(1);
	for (const bad of [
		'',
		'garbage',
		`${s}$${i}$${flip(salt!)}$${hash}`,
		`${s}$${i}$${salt}$${flip(hash!)}`,
		`${s}$1000000$${salt}$${hash}`,
		`bcrypt$${i}$${salt}$${hash}`,
		`${s}$${i}$${salt}$!!`,
		`${stored}$x`
	])
		assert.equal(await verifyPassword('pw12345678', bad), false, bad);
});

test('constantTimeEqual', () => {
	assert.equal(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2])), true);
	assert.equal(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 3])), false);
	assert.equal(constantTimeEqual(new Uint8Array([1]), new Uint8Array([1, 2])), false);
});

test('unlock cookie: valid, tampered, wrong link, wrong secret, expired', async () => {
	const now = 1_700_000_000_000;
	const exp = now + 60_000;
	const v = await signUnlock('secret', 'link-a', exp);
	assert.equal(await verifyUnlock('secret', v, 'link-a', now), true);
	assert.equal(await verifyUnlock('secret', v, 'link-b', now), false, 'other link');
	assert.equal(await verifyUnlock('other', v, 'link-a', now), false, 'other secret');
	assert.equal(await verifyUnlock('secret', v, 'link-a', exp), false, 'expired');
	const [id, , sig] = v.split('.');
	assert.equal(await verifyUnlock('secret', `${id}.${exp + 1e9}.${sig}`, 'link-a', now), false);
	const tampered = `${v.slice(0, -2)}${v.endsWith('AA') ? 'BB' : 'AA'}`;
	assert.equal(await verifyUnlock('secret', tampered, 'link-a', now), false, 'tampered sig');
	assert.equal(await verifyUnlock('secret', `${v}.x`, 'link-a', now), false);
	assert.equal(await verifyUnlock('secret', undefined, 'link-a', now), false);
	assert.equal(await verifyUnlock('secret', 'link-a.b.c', 'link-a', now), false);
});

test('link status', () => {
	const now = new Date('2026-11-27T10:00:00Z');
	const past = new Date(now.getTime() - 1);
	const future = new Date(now.getTime() + 1);
	assert.equal(linkStatus({ revokedAt: null, expiresAt: null }, now), 'active');
	assert.equal(linkStatus({ revokedAt: null, expiresAt: future }, now), 'active');
	assert.equal(linkStatus({ revokedAt: null, expiresAt: past }, now), 'expired');
	assert.equal(linkStatus({ revokedAt: null, expiresAt: now }, now), 'expired');
	assert.equal(linkStatus({ revokedAt: past, expiresAt: future }, now), 'revoked');
	assert.equal(linkStatus({ revokedAt: past, expiresAt: past }, now), 'revoked');
});

test('expiry choice and unlock lifetime', () => {
	const now = new Date('2026-11-27T10:00:00Z');
	assert.equal(expiryFrom('never', now), null);
	assert.equal(expiryFrom('7', now)?.toISOString(), '2026-12-04T10:00:00.000Z');
	const t = now.getTime();
	assert.equal(unlockExpiry(null, t), t + UNLOCK_MAX_MS);
	assert.equal(unlockExpiry(new Date(t + 1000), t), t + 1000);
	assert.equal(unlockExpiry(new Date(t + UNLOCK_MAX_MS * 3), t), t + UNLOCK_MAX_MS);
});
