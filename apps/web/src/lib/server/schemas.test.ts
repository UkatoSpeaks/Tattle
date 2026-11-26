import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	brandSchema,
	clientSchema,
	formSettingsSchema,
	inboxLinkSchema,
	parseDomains,
	safeNext
} from './schemas.ts';

test('safeNext only allows /app paths', () => {
	assert.equal(safeNext('/app/clients/x?y=1'), '/app/clients/x?y=1');
	assert.equal(safeNext('/app'), '/app');
	for (const bad of [
		'https://evil.com',
		'//evil.com',
		'/\\evil.com',
		'/application',
		'/login',
		'',
		null,
		'/app\\..\\x'
	]) {
		assert.equal(safeNext(bad), '/app', String(bad));
	}
});

test('client website gets https:// added and is normalised; bad urls and schemes rejected', () => {
	const ok = clientSchema.parse({
		name: ' Sharma Dental ',
		websiteUrl: 'sharmadental.in',
		contactEmail: ''
	});
	assert.deepEqual(ok, {
		name: 'Sharma Dental',
		websiteUrl: 'https://sharmadental.in',
		contactEmail: null
	});
	assert.equal(
		clientSchema.safeParse({ name: 'x', websiteUrl: 'javascript:alert(1)' }).success,
		false
	);
	assert.equal(clientSchema.safeParse({ name: 'x', websiteUrl: 'not a url' }).success, false);
	assert.equal(clientSchema.safeParse({ name: '', websiteUrl: 'a.in' }).success, false);
});

test('allowed domains are parsed from urls, deduped and validated', () => {
	assert.deepEqual(parseDomains('https://www.Sharma.in/contact, sharma.in\nwww.sharma.in'), [
		'www.sharma.in',
		'sharma.in'
	]);
	const s = formSettingsSchema.parse({
		allowedDomains: 'sharma.in',
		redirectUrl: '',
		notifyEmail: 'on'
	});
	assert.deepEqual(s, {
		allowedDomains: ['sharma.in'],
		redirectUrl: null,
		notifyEmail: true
	});
	assert.equal(formSettingsSchema.safeParse({ allowedDomains: 'not_a domain!' }).success, false);
});

test('brand logo must be https', () => {
	assert.equal(
		brandSchema.safeParse({ brandName: 'Studio', brandLogoUrl: 'http://x.in/a.png' }).success,
		false
	);
	assert.deepEqual(brandSchema.parse({ brandName: ' ', brandLogoUrl: '' }), {
		brandName: null,
		brandLogoUrl: null
	});
});

test('inbox link: optional password (8–128, untrimmed) and a fixed expiry choice', () => {
	assert.deepEqual(inboxLinkSchema.parse({ password: '', expiry: 'never' }), {
		password: null,
		expiry: 'never'
	});
	assert.equal(
		inboxLinkSchema.parse({ password: ' secret12 ', expiry: '7' }).password,
		' secret12 '
	);
	assert.equal(inboxLinkSchema.safeParse({ password: 'short', expiry: '7' }).success, false);
	assert.equal(
		inboxLinkSchema.safeParse({ password: 'x'.repeat(129), expiry: '7' }).success,
		false
	);
	assert.equal(inboxLinkSchema.safeParse({ password: '', expiry: '365' }).success, false);
});
