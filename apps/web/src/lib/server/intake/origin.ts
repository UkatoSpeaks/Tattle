// Who is posting? The Worker wrapper (prepare-request.js, applied by vite.config.ts in dev and
// scripts/wrap-worker.mjs in builds) moves the browser's Origin into ORIGIN_HEADER for
// POST /f/* so SvelteKit's CSRF check passes; this module reads it back and matches allowed_domains.
import { INTAKE_MARKER, ORIGIN_HEADER } from './prepare-request.js';

export { INTAKE_MARKER, ORIGIN_HEADER, prepareRequest } from './prepare-request.js';

/** The real posting origin (from the wrapper, or the plain header when no wrapper ran), else Referer's. */
export function submitterOrigin(headers: Headers): string | null {
	const origin = headers.has(INTAKE_MARKER) ? headers.get(ORIGIN_HEADER) : headers.get('origin');
	if (origin && origin !== 'null') return origin;
	try {
		const ref = headers.get('referer');
		return ref ? new URL(ref).origin : null;
	} catch {
		return null;
	}
}

/** "sharma.in" allows sharma.in and its subdomains (www.sharma.in). Empty list = any origin. */
export function isOriginAllowed(origin: string | null, allowedDomains: string[]): boolean {
	if (allowedDomains.length === 0) return true;
	if (!origin) return false;
	let host: string;
	try {
		host = new URL(origin).hostname.toLowerCase();
	} catch {
		return false;
	}
	return allowedDomains.some((d) => host === d || host.endsWith(`.${d}`));
}
