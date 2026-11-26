// App-level config: name, contact, feature flags.
// The site URL is NOT here: it's the PUBLIC_BASE_URL env var (src/env.ts) so it can differ per environment.
import { APP_NAME, TAGLINE } from '@doorman/shared';

export { APP_NAME, TAGLINE };

export const CONTACT_EMAIL = 'hello@doorman.example';

// TODO: add feature flags as needed.
export const FEATURES = {
	webPush: false,
	turnstile: false
} as const;
