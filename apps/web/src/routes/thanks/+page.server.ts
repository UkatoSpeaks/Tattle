// Default thank-you page after a form post (when the form has no redirect URL of its own).
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => {
	const raw = url.searchParams.get('back');
	let back: { href: string; host: string } | null = null;
	try {
		const u = raw ? new URL(raw) : null;
		if (u && (u.protocol === 'https:' || u.protocol === 'http:'))
			back = { href: u.href, host: u.host };
	} catch {
		back = null;
	}
	return { back };
};
