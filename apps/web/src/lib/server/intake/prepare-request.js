// Plain JS on purpose: scripts/wrap-worker.mjs copies it into the built Worker, where it runs before
// SvelteKit sees the request. (Dev needs no wrapper: SvelteKit skips CSRF in dev.)
//
// Exempts ONLY `POST /f/*` from SvelteKit's CSRF origin check: the browser's Origin moves to a private
// header and our own origin is presented. Private headers sent by clients are stripped on every route.

export const ORIGIN_HEADER = 'x-doorman-origin';
export const INTAKE_MARKER = 'x-doorman-intake';

/** @param {string} pathname */
const isSubmitPath = (pathname) => /^\/f\/[^/]+\/?$/.test(pathname);

/**
 * @param {Request} request
 * @returns {Request}
 */
export function prepareRequest(request) {
	const url = new URL(request.url);
	const submit = request.method === 'POST' && isSubmitPath(url.pathname);
	if (!submit && !request.headers.has(ORIGIN_HEADER) && !request.headers.has(INTAKE_MARKER))
		return request;
	const headers = new Headers(request.headers);
	headers.delete(ORIGIN_HEADER);
	headers.delete(INTAKE_MARKER);
	if (submit) {
		const origin = request.headers.get('origin');
		if (origin) headers.set(ORIGIN_HEADER, origin);
		headers.set(INTAKE_MARKER, '1');
		headers.set('origin', url.origin);
	}
	return new Request(request, { headers });
}
