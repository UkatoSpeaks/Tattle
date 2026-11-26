// PUBLIC client inbox: one token → one client's real leads (no spam, no locked leads), read-only.
// Password-protected links show a gate first; unlocking sets a signed cookie scoped to this path.
import { fail, redirect } from '@sveltejs/kit';
import { getDb } from '#lib/server/db.ts';
import { signUnlock, verifyPassword } from '#lib/server/inbox/crypto.ts';
import {
	cookieSecret,
	listInboxLeads,
	markOpened,
	resolveInbox,
	UNLOCK_COOKIE
} from '#lib/server/inbox/index.ts';
import { unlockExpiry } from '#lib/server/inbox/status.ts';
import { formatIst } from '#lib/server/intake/util.ts';
import { PAGE_SIZE } from '#lib/server/leads.ts';
import { allowRequest } from '#lib/server/spam/rate-limit.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, cookies, url }) => {
	const db = getDb();
	const { row, unlocked, brand } = await resolveInbox(db, params.token, cookies);
	if (!unlocked) return { brand, gate: true as const };

	const page = Math.max(
		1,
		Math.min(10_000, Number.parseInt(url.searchParams.get('page') ?? '1', 10) || 1)
	);
	const [{ items, total }] = await Promise.all([
		listInboxLeads(db, row.clientId, page),
		page === 1 ? markOpened(db, row.linkId) : null
	]);
	return {
		brand,
		gate: false as const,
		clientName: row.clientName,
		total,
		page,
		pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
		leads: items.map((l) => ({ id: l.id, preview: l.preview, receivedIst: formatIst(l.createdAt) }))
	};
};

export const actions: Actions = {
	unlock: async ({ params, cookies, request, getClientAddress }) => {
		const db = getDb();
		const { row, unlocked } = await resolveInbox(db, params.token, cookies);
		const home = `/inbox/${params.token}`;
		if (!row.passwordHash || unlocked) redirect(303, home);

		// shortcut: in-memory per isolate (see rate-limit.ts). TODO: Upstash before launch.
		if (!allowRequest(`inbox:${getClientAddress()}:${row.linkId}`, 10)) {
			return fail(429, { error: 'Too many tries. Wait a few minutes, then try again.' });
		}
		const password = String((await request.formData()).get('password') ?? '');
		if (!password || password.length > 128 || !(await verifyPassword(password, row.passwordHash))) {
			return fail(400, { error: "That password isn't right." });
		}

		const exp = unlockExpiry(row.expiresAt);
		// Kit's default makes this Secure everywhere except plain-http localhost in dev.
		cookies.set(UNLOCK_COOKIE, await signUnlock(cookieSecret(), row.linkId, exp), {
			path: home,
			httpOnly: true,
			sameSite: 'lax',
			expires: new Date(exp)
		});
		redirect(303, home);
	}
};
