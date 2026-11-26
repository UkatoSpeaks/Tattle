// Transactional email via Resend.
import { dev } from '$app/env';
import { EMAIL_FROM, RESEND_API_KEY } from '$app/env/private';
import { Resend } from 'resend';

// Resend's shared test sender: only delivers to the Resend account owner's address. Dev only.
const DEV_FROM = 'Doorman <onboarding@resend.dev>';

export async function sendEmail({
	to,
	subject,
	html,
	text
}: {
	to: string;
	subject: string;
	html: string;
	text: string;
}) {
	const from = EMAIL_FROM ?? (dev ? DEV_FROM : undefined);
	if (!RESEND_API_KEY || !from) {
		throw new Error('Email is not configured: set RESEND_API_KEY and EMAIL_FROM');
	}
	const { error } = await new Resend(RESEND_API_KEY).emails.send({ from, to, subject, html, text });
	if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
}

const escapeHtml = (s: string) =>
	s.replace(
		/[&<>"']/g,
		(c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
	);

export function magicLinkEmail(url: string) {
	const safe = escapeHtml(url);
	return {
		subject: 'Your Doorman sign-in link',
		text: `Sign in to Doorman:\n\n${url}\n\nThis link expires in 15 minutes and works once. If you didn't ask for it, ignore this email.`,
		html: `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5;color:#1c1917;max-width:480px">
<p style="font-size:20px;font-weight:700;margin:0 0 16px">Sign in to Doorman</p>
<p><a href="${safe}" style="display:inline-block;background:#f59e0b;color:#1c1917;font-weight:600;padding:12px 20px;border-radius:8px;text-decoration:none">Sign in</a></p>
<p style="color:#57534e;font-size:14px">This link expires in 15 minutes and works once. If you didn't ask for it, you can ignore this email.</p>
</div>`
	};
}
