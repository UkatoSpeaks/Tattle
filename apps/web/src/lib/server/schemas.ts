// Zod schemas for every dashboard/login input. Pure (no SvelteKit/DB imports) so `node --test` can run them.
import { z } from 'zod';

const trimmed = (max: number, label: string) =>
	z
		.string({ error: `Please enter ${label}.` })
		.trim()
		.min(1, `Please enter ${label}.`)
		.max(max, `Keep ${label} under ${max} characters.`);

const optionalString = z
	.string()
	.trim()
	.nullish()
	.transform((v) => v || null);

/** Accepts "sharmadental.in" or "https://sharmadental.in/"; returns a normalised http(s) URL. */
export const httpUrl = (label: string) =>
	z
		.string({ error: `Please enter ${label}.` })
		.trim()
		.min(1, `Please enter ${label}.`)
		.max(300, `Keep ${label} under 300 characters.`)
		.transform((v) => (/^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : `https://${v}`))
		.pipe(
			z.url({
				protocol: /^https?$/,
				hostname: z.regexes.domain,
				error: `${label[0]!.toUpperCase()}${label.slice(1)} doesn't look like a web address.`
			})
		)
		.transform((v) => {
			const u = new URL(v);
			return u.pathname === '/' && !u.search && !u.hash ? u.origin : u.href;
		});

const optionalEmail = z
	.string()
	.trim()
	.toLowerCase()
	.max(254)
	.nullish()
	.transform((v) => v || null)
	.pipe(z.email('That email doesn’t look right.').nullable());

export const clientSchema = z.object({
	name: trimmed(80, 'the client’s name'),
	websiteUrl: httpUrl('a website address'),
	contactEmail: optionalEmail
});

export const formNameSchema = z.object({ name: trimmed(60, 'a form name') });

const HOSTNAME = /^(?=.{1,253}$)(?:(?!-)[a-z0-9-]{1,63}(?<!-)\.)+[a-z]{2,63}$/;

/** "https://www.Example.in/contact, example.org" → ["www.example.in", "example.org"] */
export function parseDomains(raw: string): string[] {
	const hosts = raw
		.split(/[\s,]+/)
		.map((part) => part.trim().toLowerCase())
		.filter(Boolean)
		.map((part) => part.replace(/^[a-z][a-z0-9+.-]*:\/\//, '').split(/[/?#:]/)[0]!);
	return [...new Set(hosts)];
}

export const formSettingsSchema = z.object({
	allowedDomains: z
		.string()
		.max(2000)
		.default('')
		.transform(parseDomains)
		.pipe(
			z
				.array(z.string().regex(HOSTNAME, 'Use plain domain names like sharmadental.in.'))
				.max(20, 'Add at most 20 domains.')
		),
	redirectUrl: z
		.string()
		.trim()
		.nullish()
		.transform((v) => v || null)
		.pipe(httpUrl('a redirect URL').nullable()),
	// Checkboxes: present ("on") when ticked, absent otherwise.
	notifyEmail: z.literal('on').nullish().transform(Boolean)
});

export const brandSchema = z.object({
	brandName: optionalString.pipe(
		z.string().max(60, 'Keep your brand name under 60 characters.').nullable()
	),
	brandLogoUrl: z
		.string()
		.trim()
		.nullish()
		.transform((v) => v || null)
		.pipe(
			z
				.url({ protocol: /^https$/, error: 'Use an https:// link to an image.' })
				.max(500)
				.nullable()
		)
});

/** New client inbox link. Passwords are not trimmed: a space is a character the client typed. */
export const inboxLinkSchema = z.object({
	password: z
		.string()
		.nullish()
		.transform((v) => v || null)
		.pipe(
			z
				.string()
				.min(8, 'Use at least 8 characters, or leave it empty.')
				.max(128, 'Keep the password under 128 characters.')
				.nullable()
		),
	expiry: z.enum(['7', '30', '90', 'never'], { error: 'Choose when the link expires.' })
});

export const loginEmailSchema = z.object({
	email: z
		.string({ error: 'Please enter your email.' })
		.trim()
		.toLowerCase()
		.min(1, 'Please enter your email.')
		.max(254)
		.pipe(z.email('That doesn’t look like an email address. Check for typos.'))
});

/** Only same-site dashboard paths are allowed after login; anything else falls back to /app. */
export function safeNext(next: string | null | undefined): string {
	if (!next || !/^\/app(?:[/?#]|$)/.test(next) || next.includes('\\') || next.startsWith('//')) {
		return '/app';
	}
	return next;
}

/** First message per field, for re-rendering forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
	const out: Record<string, string> = {};
	for (const issue of error.issues) {
		const key = String(issue.path[0] ?? 'form');
		out[key] ??= issue.message;
	}
	return out;
}
