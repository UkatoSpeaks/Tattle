import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	INTAKE_MARKER,
	ORIGIN_HEADER,
	isOriginAllowed,
	prepareRequest,
	submitterOrigin
} from './origin.ts';
import { IntakeError, parseBody, splitReserved } from './parse-body.ts';
import { csvRow, formatIst, hashIp, istMonth, istMonthStart } from './util.ts';

const post = (body: BodyInit, type: string, extra: Record<string, string> = {}) =>
	new Request('https://doorman.example/f/abc', {
		method: 'POST',
		body,
		headers: { 'content-type': type, ...extra }
	});

const rejects = async (p: Promise<unknown>, status: number) => {
	await assert.rejects(p, (e: unknown) => e instanceof IntakeError && e.status === status);
};

test('urlencoded: repeated keys become arrays, unicode survives', async () => {
	const f = await parseBody(
		post(
			'name=Priya+N%C4%81ir&interest=braces&interest=cleaning&msg=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87',
			'application/x-www-form-urlencoded'
		)
	);
	assert.deepEqual(f, { name: 'Priya Nāir', interest: ['braces', 'cleaning'], msg: 'नमस्ते' });
});

test('multipart: text fields ok, empty file input ignored, real upload rejected', async () => {
	const ok = new FormData();
	ok.append('name', 'Rahul');
	ok.append('cv', new File([], ''));
	const r1 = new Request('https://x/f/a', { method: 'POST', body: ok });
	// Runtimes surface an empty file input as either a zero-byte File (skipped) or '' (kept as empty text).
	const parsed = await parseBody(r1);
	assert.equal(parsed.name, 'Rahul');
	assert.ok(parsed.cv === undefined || parsed.cv === '');
	const bad = new FormData();
	bad.append('cv', new File(['hello'], 'cv.pdf'));
	await rejects(parseBody(new Request('https://x/f/a', { method: 'POST', body: bad })), 400);
});

test('json: flat values and lists; nested objects and non-objects rejected', async () => {
	assert.deepEqual(
		await parseBody(
			post(
				JSON.stringify({ a: 'x', n: 5, ok: true, tags: ['p', 'q'], z: null }),
				'application/json'
			)
		),
		{
			a: 'x',
			n: '5',
			ok: 'true',
			tags: ['p', 'q'],
			z: ''
		}
	);
	await rejects(parseBody(post('{"a":{"b":1}}', 'application/json')), 400);
	await rejects(parseBody(post('[1,2]', 'application/json')), 400);
	await rejects(parseBody(post('{bad', 'application/json')), 400);
});

test('limits: 64 KB body (with or without Content-Length), 50 fields, 5000 chars', async () => {
	await rejects(
		parseBody(post(`m=${'a'.repeat(70_000)}`, 'application/x-www-form-urlencoded')),
		413
	);
	await rejects(
		parseBody(post('a=1', 'application/x-www-form-urlencoded', { 'content-length': '999999' })),
		413
	);
	const stream = new ReadableStream({
		start(c) {
			for (let i = 0; i < 70; i++) c.enqueue(new TextEncoder().encode('a'.repeat(1024)));
			c.close();
		}
	});
	await rejects(readStream(stream), 413);
	await rejects(
		parseBody(
			post(
				Array.from({ length: 51 }, (_, i) => `f${i}=x`).join('&'),
				'application/x-www-form-urlencoded'
			)
		),
		400
	);
	await rejects(parseBody(post(`m=${'a'.repeat(5001)}`, 'application/x-www-form-urlencoded')), 400);
	await rejects(parseBody(post('a=1', 'text/plain')), 415);
});
const readStream = (body: ReadableStream) =>
	parseBody(
		new Request('https://x/f/a', {
			method: 'POST',
			body,
			headers: { 'content-type': 'application/x-www-form-urlencoded' },
			duplex: 'half'
		} as RequestInit)
	);

test('reserved fields are split out; _redirect is dropped, not used', () => {
	const r = splitReserved({
		name: 'A',
		_gotcha: '',
		_t: '3200',
		_redirect: 'https://evil.example',
		'cf-turnstile-response': 'tok'
	});
	assert.deepEqual(r, { data: { name: 'A' }, gotcha: '', elapsed: '3200', turnstileToken: 'tok' });
});

test('origin matching: exact domain + subdomains only; empty list allows all', () => {
	assert.equal(isOriginAllowed('https://www.sharma.in', ['sharma.in']), true);
	assert.equal(isOriginAllowed('https://sharma.in', ['sharma.in']), true);
	assert.equal(isOriginAllowed('https://evilsharma.in', ['sharma.in']), false);
	assert.equal(isOriginAllowed('https://sharma.in.evil.com', ['sharma.in']), false);
	assert.equal(isOriginAllowed(null, ['sharma.in']), false);
	assert.equal(isOriginAllowed(null, []), true);
});

test('worker wrapper: only POST /f/* is rewritten; spoofed private headers are stripped everywhere', () => {
	const sub = prepareRequest(
		new Request('https://doorman.example/f/AbC123', {
			method: 'POST',
			headers: { origin: 'https://sharma.in' }
		})
	);
	assert.equal(sub.headers.get('origin'), 'https://doorman.example');
	assert.equal(sub.headers.get(ORIGIN_HEADER), 'https://sharma.in');
	assert.equal(submitterOrigin(sub.headers), 'https://sharma.in');

	const app = new Request('https://doorman.example/app?/create', {
		method: 'POST',
		headers: { origin: 'https://evil.example', [ORIGIN_HEADER]: 'x', [INTAKE_MARKER]: '1' }
	});
	const out = prepareRequest(app);
	assert.equal(
		out.headers.get('origin'),
		'https://evil.example',
		'CSRF still sees the real origin on other routes'
	);
	assert.equal(out.headers.has(ORIGIN_HEADER), false);
	assert.equal(out.headers.has(INTAKE_MARKER), false);

	const spoofSubmit = prepareRequest(
		new Request('https://doorman.example/f/AbC123', {
			method: 'POST',
			headers: { [ORIGIN_HEADER]: 'https://sharma.in' }
		})
	);
	assert.equal(
		submitterOrigin(spoofSubmit.headers),
		null,
		"a client can't claim an origin via the private header"
	);
	const get = new Request('https://doorman.example/f/AbC123');
	assert.equal(prepareRequest(get), get);
});

test('referer is the fallback origin', () => {
	assert.equal(
		submitterOrigin(new Headers({ referer: 'https://www.sharma.in/contact?x=1' })),
		'https://www.sharma.in'
	);
});

test('IST month rolls over at midnight India time, not UTC', () => {
	assert.equal(istMonth(new Date('2026-11-30T18:29:00Z')), '2026-11');
	assert.equal(istMonth(new Date('2026-11-30T18:31:00Z')), '2026-12');
});

test('ip hash is salted and stable', async () => {
	const a = await hashIp('203.0.113.7', 's1');
	assert.match(a, /^[0-9a-f]{64}$/);
	assert.equal(a, await hashIp('203.0.113.7', 's1'));
	assert.notEqual(a, await hashIp('203.0.113.7', 's2'));
});

test('csv: quoting and formula-injection guard', () => {
	assert.equal(
		csvRow(['a', 'b,c', 'say "hi"', '=HYPERLINK("x")', ['p', 'q'], null]),
		'a,"b,c","say ""hi""","\'=HYPERLINK(""x"")","p, q",'
	);
	assert.equal(csvRow(['+91 98765 43210']), "'+91 98765 43210");
});

test('IST month start and display format', () => {
	assert.equal(
		istMonthStart(new Date('2026-11-30T20:00:00Z')).toISOString(),
		'2026-11-30T18:30:00.000Z'
	);
	assert.match(formatIst(new Date('2026-11-27T10:15:00Z')), /27 Nov 2026, 3:45\s?pm IST/i);
});

test('multipart with a mixed-case boundary (as Chrome/Safari send) parses', async () => {
	const boundary = '----WebKitFormBoundaryAbC7xYz';
	const body = [
		`--${boundary}`,
		'Content-Disposition: form-data; name="name"',
		'',
		'Priya',
		`--${boundary}--`,
		''
	].join('\r\n');
	assert.deepEqual(await parseBody(post(body, `multipart/form-data; boundary=${boundary}`)), {
		name: 'Priya'
	});
	const withFile = [
		`--${boundary}`,
		'Content-Disposition: form-data; name="cv"; filename="cv.pdf"',
		'Content-Type: application/pdf',
		'',
		'PDFDATA',
		`--${boundary}--`,
		''
	].join('\r\n');
	await rejects(parseBody(post(withFile, `multipart/form-data; boundary=${boundary}`)), 400);
});
