// Pure pieces of the lead email alert (unit-tested): recipient, content, flood brake, retries.

export const MAX_ALERTS_PER_FORM_PER_HOUR = 20;

type Field = { key: string; value: string };

const escapeHtml = (s: string) =>
	s.replace(
		/[&<>"']/g,
		(c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
	);
/** Header-safe single line (no CR/LF, no angle brackets/quotes in display names). */
const oneLine = (s: string, max: number) =>
	s
		.replace(/[\r\n<>"]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, max);
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

/** Client's email when set (they own the enquiry); otherwise the freelancer. */
export function chooseRecipient(clientEmail: string | null, ownerEmail: string) {
	return clientEmail
		? { to: clientEmail, mode: 'client' as const }
		: { to: ownerEmail, mode: 'owner' as const };
}

/** The visitor's email, so "Reply" answers them directly. Prefers a field named like "email". */
export function visitorEmail(fields: Field[]): string | null {
	const named = fields.find((f) => /e-?mail/i.test(f.key) && EMAIL.test(f.value.trim()));
	const any = named ?? fields.find((f) => EMAIL.test(f.value.trim()));
	return any ? any.value.trim() : null;
}

/** "Brand (via Doorman) <verified@address>": keeps the verified sending address, swaps only the name. */
export function composeFrom(configured: string, fromName?: string) {
	if (!fromName) return configured;
	const address = configured.match(/<([^>]+)>/)?.[1] ?? configured.trim();
	return `${oneLine(fromName, 80)} <${address}>`;
}

export const isThrottled = (alertsInLastHour: number, max = MAX_ALERTS_PER_FORM_PER_HOUR) =>
	alertsInLastHour >= max;

export function leadEmail(input: {
	mode: 'client' | 'owner';
	clientName: string;
	formName: string;
	brandName: string | null;
	who: string;
	fields: Field[];
	referrer: string | null;
	receivedIst: string;
	leadUrl: string;
}) {
	const who = oneLine(input.who || 'a visitor', 80);
	const client = oneLine(input.clientName, 80);
	const subject =
		input.mode === 'client'
			? `New enquiry from your website: ${who}`
			: `New lead for ${client}: ${who}`;
	const brand = input.brandName ? oneLine(input.brandName, 60) : '';
	const fromName = input.mode === 'client' && brand ? `${brand} (via Doorman)` : 'Doorman';
	const replyTo = visitorEmail(input.fields);
	const source = input.referrer && /^https?:\/\//i.test(input.referrer) ? input.referrer : null;

	const rows = input.fields
		.map(
			(f) =>
				`<tr><td style="padding:8px 12px 8px 0;color:#57534e;vertical-align:top;white-space:nowrap">${escapeHtml(f.key)}</td><td style="padding:8px 0;white-space:pre-wrap;word-break:break-word">${escapeHtml(f.value) || '—'}</td></tr>`
		)
		.join('');
	const intro =
		input.mode === 'client'
			? `Someone filled in the contact form on your website.${replyTo ? ' Reply to this email to answer them directly.' : ''}`
			: `A new lead came in through <strong>${escapeHtml(input.formName)}</strong> for ${escapeHtml(client)}.`;
	const button =
		input.mode === 'owner'
			? `<p style="margin:24px 0 0"><a href="${escapeHtml(input.leadUrl)}" style="display:inline-block;background:#f59e0b;color:#1c1917;font-weight:600;padding:10px 18px;border-radius:8px;text-decoration:none">Open in Doorman</a></p>`
			: '';
	const html = `<div style="font-family:system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.5;color:#1c1917;max-width:560px">
<p style="font-size:18px;font-weight:700;margin:0 0 4px">${escapeHtml(input.mode === 'client' ? 'New enquiry' : `New lead · ${client}`)}</p>
<p style="margin:0 0 16px;color:#57534e">${intro}</p>
<table style="border-collapse:collapse;width:100%;border-top:1px solid #e6dfd3">${rows}</table>
<p style="margin:16px 0 0;font-size:13px;color:#78716c">Received ${escapeHtml(input.receivedIst)}${source ? ` from <a href="${escapeHtml(source)}" style="color:#78716c">${escapeHtml(source)}</a>` : ''}</p>
${button}
<p style="margin:32px 0 0;font-size:12px;color:#a8a29e">Sent by Doorman</p>
</div>`;
	const text = [
		input.mode === 'client'
			? 'New enquiry from your website'
			: `New lead for ${client} (${input.formName})`,
		'',
		...input.fields.map((f) => `${f.key}: ${f.value}`),
		'',
		`Received ${input.receivedIst}${source ? ` from ${source}` : ''}`,
		...(input.mode === 'owner' ? ['', `Open in Doorman: ${input.leadUrl}`] : []),
		'',
		'Sent by Doorman'
	].join('\n');
	return { subject, html, text, fromName, replyTo };
}

/** Runs `fn` up to `attempts` times, waiting between tries. Returns the last error message on failure. */
export async function withRetry(
	fn: () => Promise<void>,
	{
		delays = [1000, 3000],
		sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
	} = {}
): Promise<string | null> {
	let lastError = '';
	for (let attempt = 0; attempt <= delays.length; attempt++) {
		try {
			await fn();
			return null;
		} catch (err) {
			lastError = err instanceof Error ? err.message : String(err);
			if (attempt < delays.length) await sleep(delays[attempt]!);
		}
	}
	return lastError.slice(0, 500);
}
