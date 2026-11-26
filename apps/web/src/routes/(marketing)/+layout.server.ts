// Marketing pages only need to know whether to show "Log in" or "Dashboard" in the nav.
// Cookie presence is enough (no DB lookup here); a stale cookie just lands on /login via /app's real check.
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies }) => ({
	// "better-auth.session_token" over http, "__Secure-better-auth.session_token" over https.
	signedIn: cookies
		.getAll()
		.some((c) => c.name.endsWith('better-auth.session_token') && c.value !== '')
});
