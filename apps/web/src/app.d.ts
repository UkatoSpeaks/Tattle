// See https://svelte.dev/docs/kit/types#app.d.ts
import type { SessionUser } from './lib/server/auth';

declare global {
	namespace App {
		interface Locals {
			user: SessionUser | null;
			session: { id: string; expiresAt: Date } | null;
		}
		interface Platform {
			env: Record<string, string | undefined>;
		}
	}
}

export {};
