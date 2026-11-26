// PUBLIC form submit endpoint. Client sites POST here from any origin.
// RULE (CLAUDE.md): everything is scoped to the one form found by publicId; nothing else is readable.
// CSRF: only this route is exempted, by the Worker wrapper in vite.config.ts (see #lib/server/intake/origin.ts).
import { IP_HASH_SALT, TURNSTILE_SECRET } from '$app/env/private';
import { waitUntil } from 'cloudflare:workers';
import { getDb } from '#lib/server/db.ts';
import { isOriginAllowed, submitterOrigin } from '#lib/server/intake/origin.ts';
import { IntakeError, parseBody, splitReserved } from '#lib/server/intake/parse-body.ts';
import { findFormByPublicId, saveLead, saveSpam } from '#lib/server/intake/save.ts';
import { hashIp, istMonth } from '#lib/server/intake/util.ts';
import { notifySubmission } from '#lib/server/notify/submission.ts';
import { assessSubmission } from '#lib/server/spam/index.ts';
import { verifyTurnstile } from '#lib/server/spam/turnstile.ts';
import type { RequestHandler } from './$types';

const wantsHtml = (request: Request) => (request.headers.get('accept') ?? '').includes('text/html');

function corsHeaders(origin: string | null, allowedDomains: string[]): Record<string, string> {
	const base = {
		Vary: 'Origin',
		'Access-Control-Allow-Methods': 'POST, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type, Accept'
	};
	if (allowedDomains.length === 0) return { ...base, 'Access-Control-Allow-Origin': origin ?? '*' };
	return origin && isOriginAllowed(origin, allowedDomains)
		? { ...base, 'Access-Control-Allow-Origin': origin }
		: base;
}

const escapeHtml = (s: string) =>
	s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function errorResponse(
	request: Request,
	status: number,
	message: string,
	headers: Record<string, string> = {}
) {
	if (wantsHtml(request)) {
		const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Message not sent</title>
<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1.25rem;color:#1c1917;line-height:1.5">
<h1 style="font-size:1.5rem">Your message wasn't sent</h1><p>${escapeHtml(message)}</p><p><a href="javascript:history.back()">Go back</a></p></body>`;
		return new Response(html, {
			status,
			headers: { ...headers, 'content-type': 'text/html; charset=utf-8' }
		});
	}
	return Response.json({ ok: false, error: message }, { status, headers });
}

export const OPTIONS: RequestHandler = async ({ params, request }) => {
	const form = await findFormByPublicId(getDb(), params.publicId);
	if (!form) return new Response(null, { status: 404 });
	const origin = submitterOrigin(request.headers);
	return new Response(null, {
		status: 204,
		headers: { ...corsHeaders(origin, form.allowedDomains), 'Access-Control-Max-Age': '86400' }
	});
};

export const POST: RequestHandler = async ({ params, request, getClientAddress, url }) => {
	const db = getDb();
	const form = await findFormByPublicId(db, params.publicId);
	if (!form)
		return errorResponse(
			request,
			404,
			'This form link does not exist. Check the form’s action URL.'
		);

	const origin = submitterOrigin(request.headers);
	const cors = corsHeaders(origin, form.allowedDomains);
	if (!isOriginAllowed(origin, form.allowedDomains)) {
		return errorResponse(
			request,
			403,
			'This form only accepts messages from its own website.',
			cors
		);
	}

	let fields;
	try {
		fields = await parseBody(request);
	} catch (err) {
		if (err instanceof IntakeError) return errorResponse(request, err.status, err.message, cors);
		throw err;
	}
	const { data, gotcha, elapsed, turnstileToken } = splitReserved(fields);

	const ip = getClientAddress() || '';
	// The raw IP is only used in memory (rate limit); storage gets a salted hash. A missing salt must
	// never cost a lead, so it degrades to storing no hash.
	if (!IP_HASH_SALT) console.error('IP_HASH_SALT is not set: storing submissions without ip_hash');
	const ipHash = ip && IP_HASH_SALT ? await hashIp(ip, IP_HASH_SALT) : null;
	const turnstilePassed = form.turnstileEnabled
		? await verifyTurnstile({ token: turnstileToken, secret: TURNSTILE_SECRET, ip })
		: null;

	const verdict = assessSubmission({
		data,
		gotcha,
		elapsed,
		turnstilePassed,
		rateKey: `${form.id}:${ip || 'unknown'}`
	});
	const meta = {
		ipHash,
		userAgent: request.headers.get('user-agent')?.slice(0, 500) ?? null,
		referrer: request.headers.get('referer')?.slice(0, 2000) ?? null
	};

	if (verdict.kind === 'spam') {
		await saveSpam(db, { formId: form.id, data, reason: verdict.reason, ...meta });
	} else if (verdict.kind === 'ok') {
		const lead = await saveLead(db, {
			formId: form.id,
			userId: form.userId,
			plan: form.plan,
			month: istMonth(),
			data,
			...meta
		});
		if (!lead.locked)
			waitUntil(notifySubmission(lead.id).catch((e) => console.error('notify failed', e)));
	}
	// 'drop' (flood past the hard cap): not stored. Same response either way so bots learn nothing.

	if (wantsHtml(request)) {
		const back =
			meta.referrer && /^https?:\/\//i.test(meta.referrer)
				? `?back=${encodeURIComponent(meta.referrer)}`
				: '';
		const location = form.redirectUrl ?? new URL(`/thanks${back}`, url).href;
		return new Response(null, { status: 303, headers: { ...cors, location } });
	}
	return Response.json({ ok: true }, { headers: cors });
};
