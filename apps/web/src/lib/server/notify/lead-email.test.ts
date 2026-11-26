import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	chooseRecipient,
	composeFrom,
	isThrottled,
	leadEmail,
	visitorEmail,
	withRetry
} from './lead-email.ts';

const base = {
	clientName: 'Sharma Dental',
	formName: 'Contact page',
	brandName: 'Studio Mehta',
	who: 'Priya Nair',
	fields: [
		{ key: 'name', value: 'Priya Nair' },
		{ key: 'email', value: 'priya@example.in' },
		{ key: 'message', value: 'Need a quote <b>now</b>' }
	],
	referrer: 'https://sharmadental.in/contact',
	receivedIst: '27 Nov 2026, 3:45 pm IST',
	leadUrl: 'https://doorman.example/app/clients/c/forms/f/leads/l'
};

test('recipient: client email when set, else the freelancer', () => {
	assert.deepEqual(chooseRecipient('front@sharma.in', 'me@studio.in'), {
		to: 'front@sharma.in',
		mode: 'client'
	});
	assert.deepEqual(chooseRecipient(null, 'me@studio.in'), { to: 'me@studio.in', mode: 'owner' });
});

test('client email: freelancer brand in From, visitor in Reply-To, no dashboard link', () => {
	const e = leadEmail({ ...base, mode: 'client' });
	assert.equal(e.subject, 'New enquiry from your website: Priya Nair');
	assert.equal(e.fromName, 'Studio Mehta (via Doorman)');
	assert.equal(e.replyTo, 'priya@example.in');
	assert.ok(!e.html.includes('Open in Doorman') && !e.text.includes('Open in Doorman'));
});

test('owner email: names the client, links to the lead, plain Doorman sender', () => {
	const e = leadEmail({ ...base, mode: 'owner' });
	assert.equal(e.subject, 'New lead for Sharma Dental: Priya Nair');
	assert.equal(e.fromName, 'Doorman');
	assert.ok(e.html.includes(base.leadUrl) && e.text.includes(base.leadUrl));
});

test('visitor content is escaped; header values cannot carry line breaks', () => {
	const e = leadEmail({
		...base,
		mode: 'client',
		who: 'Evil\r\nBcc: x@y.z',
		brandName: 'Bad "Brand" <x>'
	});
	assert.ok(e.html.includes('Need a quote &lt;b&gt;now&lt;/b&gt;'));
	assert.ok(!e.html.includes('<b>now</b>'));
	assert.ok(!/[\r\n]/.test(e.subject));
	assert.ok(!/[<>"]/.test(e.fromName));
	const noLink = leadEmail({ ...base, mode: 'client', referrer: 'javascript:alert(1)' });
	assert.ok(!noLink.html.includes('javascript:'));
});

test('reply-to picks a real email, prefers the email field, else none', () => {
	assert.equal(visitorEmail([{ key: 'contact', value: 'not an email' }]), null);
	assert.equal(
		visitorEmail([
			{ key: 'note', value: 'a@b.in' },
			{ key: 'Email', value: ' c@d.in ' }
		]),
		'c@d.in'
	);
});

test('flood brake at 20 alerts per form per hour', () => {
	assert.equal(isThrottled(19), false);
	assert.equal(isThrottled(20), true);
});

test('retry: succeeds on a later try; reports the last error after all tries', async () => {
	let calls = 0;
	const noWait = { delays: [0, 0], sleep: async () => {} };
	assert.equal(
		await withRetry(async () => {
			if (++calls < 3) throw new Error('flaky');
		}, noWait),
		null
	);
	assert.equal(calls, 3);
	assert.equal(
		await withRetry(async () => {
			throw new Error('Resend: 403 not allowed');
		}, noWait),
		'Resend: 403 not allowed'
	);
});

test('sender: brand name replaces the display name, the verified address stays', () => {
	assert.equal(
		composeFrom('Doorman <alerts@doorman.in>', 'Studio Mehta (via Doorman)'),
		'Studio Mehta (via Doorman) <alerts@doorman.in>'
	);
	assert.equal(composeFrom('alerts@doorman.in', 'Doorman'), 'Doorman <alerts@doorman.in>');
	assert.equal(composeFrom('Doorman <alerts@doorman.in>'), 'Doorman <alerts@doorman.in>');
	assert.equal(composeFrom('a@b.in', 'Evil\r\nBcc: x'), 'Evil Bcc: x <a@b.in>');
});
