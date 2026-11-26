// Typed env vars (SvelteKit 3). Server code imports private ones from '$app/env/private',
// anything with `public: true` from '$app/env/public'. Full key list: /.env.example.
// Most are optional here so the marketing site boots without them; the code that needs a value
// throws a clear error when it's missing (e.g. getDb(), getAuth(), sendEmail()).
import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod';

const optional = { schema: (value: string | undefined) => value || undefined };

export const variables = defineEnvVars({
	DATABASE_URL: optional,
	BETTER_AUTH_SECRET: optional,
	// Origin Better Auth builds callback/magic links from, e.g. http://localhost:5173. Defaults to the request origin.
	BETTER_AUTH_URL: optional,
	GOOGLE_CLIENT_ID: optional,
	GOOGLE_CLIENT_SECRET: optional,
	RESEND_API_KEY: optional,
	EMAIL_FROM: optional,
	// Salt for submitter IP hashes. Required for /f submissions.
	IP_HASH_SALT: optional,
	// HMAC key for the client inbox's password cookie. Required for password-protected /inbox links.
	INBOX_COOKIE_SECRET: optional,
	// Cloudflare Turnstile server secret, for forms with turnstile_enabled.
	TURNSTILE_SECRET: optional,
	// Canonical site origin, no trailing slash. Used for canonical/OG/share/form URLs.
	PUBLIC_BASE_URL: {
		public: true,
		schema: z.url().transform((url) => url.replace(/\/+$/, ''))
	}
});
