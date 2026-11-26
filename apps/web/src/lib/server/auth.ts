// Better Auth: Google OAuth (only when configured) + email magic link, on the shared Drizzle schema.
// Transactions: the Drizzle adapter only opens transactions on MySQL; on Postgres with
// `transaction: false` (the default) it doesn't, so the Neon HTTP driver works here. See CLAUDE.md.
import { dev } from '$app/env';
import {
	BETTER_AUTH_SECRET,
	BETTER_AUTH_URL,
	GOOGLE_CLIENT_ID,
	GOOGLE_CLIENT_SECRET
} from '$app/env/private';
import { getRequestEvent } from '$app/server';
import { schema } from '@doorman/db';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { magicLink } from 'better-auth/plugins/magic-link';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getDb } from './db';
import { magicLinkEmail, sendEmail } from './notify/email';

export const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

function createAuth() {
	if (!BETTER_AUTH_SECRET) throw new Error('BETTER_AUTH_SECRET is not set');
	return betterAuth({
		// Dev: follow whatever local port Vite picked (5173, 5174, 5175…), so magic links always point
		// back at the server you're using. Only localhost is allowed. Production: the fixed origin.
		baseURL: dev
			? { allowedHosts: ['localhost:*', '127.0.0.1:*'], protocol: 'http' }
			: BETTER_AUTH_URL,
		secret: BETTER_AUTH_SECRET,
		database: drizzleAdapter(getDb(), {
			provider: 'pg',
			usePlural: true,
			schema: {
				users: schema.users,
				sessions: schema.sessions,
				accounts: schema.accounts,
				verifications: schema.verifications
			}
		}),
		user: {
			additionalFields: {
				// input: false → can't be set through Better Auth's sign-up/update endpoints.
				plan: { type: 'string', defaultValue: 'free', input: false },
				brandName: { type: 'string', required: false, input: false },
				brandLogoUrl: { type: 'string', required: false, input: false }
			}
		},
		socialProviders: googleEnabled
			? { google: { clientId: GOOGLE_CLIENT_ID!, clientSecret: GOOGLE_CLIENT_SECRET! } }
			: {},
		plugins: [
			magicLink({
				expiresIn: 15 * 60,
				storeToken: 'hashed',
				sendMagicLink: async ({ email, url }) => {
					// Dev only (never keyed off a missing env var): print the link so local testing
					// works for any address, since Resend's test sender only delivers to its owner.
					if (dev) console.info(`\n[dev] Magic link for ${email}:\n${url}\n`);
					try {
						await sendEmail({ to: email, ...magicLinkEmail(url) });
					} catch (err) {
						if (!dev) throw err;
						console.warn('[dev] Magic link email not sent (link printed above):', String(err));
					}
				}
			}),
			sveltekitCookies(getRequestEvent) // must stay last
		]
	});
}

let instance: ReturnType<typeof createAuth> | undefined;
/** Lazily created so the marketing pages never need auth env vars. */
export function getAuth() {
	return (instance ??= createAuth());
}

export type SessionUser = ReturnType<typeof createAuth>['$Infer']['Session']['user'];
