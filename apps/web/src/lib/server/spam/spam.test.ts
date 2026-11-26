import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Fields } from '../intake/parse-body.ts';
import { checkContent, looksRandom } from './content.ts';
import { isGotchaFilled } from './honeypot.ts';
import { assessSubmission, HARD_LIMIT, SOFT_LIMIT } from './index.ts';
import { allowRequest, countHit } from './rate-limit.ts';
import { isTooFast } from './timing.ts';
import { verifyTurnstile } from './turnstile.ts';

test('honeypot', () => {
	assert.equal(isGotchaFilled(''), false);
	assert.equal(isGotchaFilled('  '), false);
	assert.equal(isGotchaFilled('http://spam'), true);
});

test('timing: optional, measured as elapsed ms; fast or tampered → spam', () => {
	assert.equal(isTooFast(undefined), false);
	assert.equal(isTooFast(''), false);
	assert.equal(isTooFast('8500'), false);
	assert.equal(isTooFast('1200'), true);
	assert.equal(isTooFast('-50'), true);
	assert.equal(isTooFast('abc'), true);
});

test('turnstile: success only on success:true; missing token/secret, errors and network failures → false', async () => {
	const fake = (body: unknown, ok = true) =>
		(async () => new Response(JSON.stringify(body), { status: ok ? 200 : 500 })) as typeof fetch;
	assert.equal(
		await verifyTurnstile({ token: 't', secret: 's', fetchImpl: fake({ success: true }) }),
		true
	);
	assert.equal(
		await verifyTurnstile({ token: 't', secret: 's', fetchImpl: fake({ success: false }) }),
		false
	);
	assert.equal(
		await verifyTurnstile({ token: 't', secret: 's', fetchImpl: fake({}, false) }),
		false
	);
	assert.equal(
		await verifyTurnstile({ token: '', secret: 's', fetchImpl: fake({ success: true }) }),
		false
	);
	assert.equal(
		await verifyTurnstile({ token: 't', secret: undefined, fetchImpl: fake({ success: true }) }),
		false
	);
	const boom = (async () => {
		throw new Error('offline');
	}) as typeof fetch;
	assert.equal(await verifyTurnstile({ token: 't', secret: 's', fetchImpl: boom }), false);
});

test('rate limit: countHit counts every hit; allowRequest still blocks at the limit', () => {
	const t = 5_000_000;
	assert.equal(countHit('k1', 1000, t), 1);
	assert.equal(countHit('k1', 1000, t + 1), 2);
	assert.equal(countHit('k1', 1000, t + 2000), 1, 'window expired');
	for (let i = 0; i < 3; i++) assert.equal(allowRequest('k2', 3, 1000, t + i), true);
	assert.equal(allowRequest('k2', 3, 1000, t + 10), false);
});

test('content: real Indian leads pass', () => {
	const leads: Fields[] = [
		{
			name: 'Priyanka Chaudhary',
			email: 'priyanka@gmail.com',
			phone: '+91 98765 43210',
			message: 'Need a quote for braces. Saturday slots? My site: https://priyanka.in'
		},
		{ name: 'Sai', message: 'Hi' },
		{ name: 'Bhupinder Singh', message: 'नमस्ते, क्या आप रविवार को खुले हैं?' },
		{ name: 'Krishnamurthy', city: 'Thiruvananthapuram', order: 'ORD20261127' },
		{ name: 'Rhythm Gupta', message: 'Looking for SEO-friendly website redesign' }
	];
	for (const data of leads) {
		assert.equal(checkContent(data), null, JSON.stringify(data));
	}
});

test('content: links, link-only, phrases, random junk', () => {
	assert.match(
		checkContent({ message: 'a http://1.com b http://2.com c http://3.com d www.4.com' })!,
		/too many links/
	);
	assert.equal(
		checkContent({ name: 'x y', message: 'https://cheap-pills.example' }),
		'message is only links'
	);
	assert.match(
		checkContent({ message: 'We offer SEO   services to rank your site' })!,
		/spam phrase/
	);
	assert.match(
		checkContent({ name: 'xJ8kQz9LmP2w', message: 'hello there' })!,
		/random characters in "name"/
	);
	assert.equal(looksRandom('sdfghjklqwrt'), true);
	assert.equal(looksRandom('WhatsApp'), false);
	assert.equal(looksRandom('9876543210'), false);
});

test('verdict: ordering, soft spam limit and hard drop', () => {
	const base = {
		data: { name: 'Asha', message: 'Hello' },
		gotcha: '',
		elapsed: undefined,
		turnstilePassed: null,
		now: 9_000_000
	};
	assert.deepEqual(assessSubmission({ ...base, rateKey: 'v1' }), { kind: 'ok' });
	assert.deepEqual(assessSubmission({ ...base, rateKey: 'v2', gotcha: 'x' }), {
		kind: 'spam',
		reason: 'honeypot field filled'
	});
	assert.equal(assessSubmission({ ...base, rateKey: 'v3', turnstilePassed: false }).kind, 'spam');
	const kinds = Array.from(
		{ length: HARD_LIMIT + 1 },
		(_, i) => assessSubmission({ ...base, rateKey: 'flood', now: base.now + i }).kind
	);
	assert.deepEqual(kinds.slice(0, SOFT_LIMIT), Array(SOFT_LIMIT).fill('ok'));
	assert.equal(kinds[SOFT_LIMIT], 'spam');
	assert.equal(kinds[HARD_LIMIT], 'drop');
});

test('content check is stateless across calls (no global-regex lastIndex leak)', () => {
	const linkOnly = { name: 'x y', message: 'https://a.example' };
	for (let i = 0; i < 3; i++) assert.equal(checkContent(linkOnly), 'message is only links');
});
