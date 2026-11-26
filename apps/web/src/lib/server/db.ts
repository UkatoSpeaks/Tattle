// DB client for the web app (Neon over HTTP; cheap to create per request).
import { createDb } from '@doorman/db';
import { DATABASE_URL } from '$app/env/private';

export function getDb() {
	if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');
	return createDb(DATABASE_URL);
}
