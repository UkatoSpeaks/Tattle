// Server hooks: Better Auth's API routes, the session on locals, and the /app gate.
import { building } from '$app/env';
import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { getAuth } from '#lib/server/auth.ts';

// Only these areas touch auth; the marketing site never hits the database for a session.
const AUTH_AREAS = ['/app', '/login', '/logout', '/api/auth'];
const inArea = (path: string, area: string) => path === area || path.startsWith(`${area}/`);

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;
	event.locals.session = null;
	const path = event.url.pathname;
	// Client inboxes are public (no session) but private: never indexed, cached or leaked via Referer.
	// Set here so the neutral 404 page gets the headers too.
	if (inArea(path, '/inbox')) {
		const response = await resolve(event);
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
		response.headers.set('Referrer-Policy', 'no-referrer');
		response.headers.set('Cache-Control', 'private, no-store');
		return response;
	}
	if (building || !AUTH_AREAS.some((area) => inArea(path, area))) return resolve(event);

	const auth = getAuth();
	if (!inArea(path, '/api/auth')) {
		const result = await auth.api.getSession({ headers: event.request.headers });
		event.locals.user = result?.user ?? null;
		event.locals.session = result?.session ?? null;
	}

	// The real gate for the dashboard: covers page loads AND form actions (actions don't run layout loads).
	if (inArea(path, '/app') && !event.locals.user) {
		// For form posts keep just the page path (the query is the action name, e.g. ?/create).
		const next = event.request.method === 'GET' ? path + event.url.search : path;
		redirect(303, `/login?next=${encodeURIComponent(next)}`);
	}

	return svelteKitHandler({ auth, event, resolve, building });
};
