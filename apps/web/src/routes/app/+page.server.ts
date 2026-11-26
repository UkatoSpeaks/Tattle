// Clients overview + create client (plan-limited).
import { PLANS } from '@doorman/shared';
import { schema } from '@doorman/db';
import { fail, redirect } from '@sveltejs/kit';
import { getDb } from '#lib/server/db.ts';
import { formatIst } from '#lib/server/intake/util.ts';
import { clientsOverview } from '#lib/server/leads.ts';
import { timeAgo } from '#lib/time.ts';
import { clientAllowance } from '#lib/server/limits.ts';
import { requireUser } from '#lib/server/ownership.ts';
import { clientSchema, fieldErrors } from '#lib/server/schemas.ts';
import type { Actions, PageServerLoad } from './$types';

const { clients } = schema;

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const db = getDb();
	const now = new Date();
	const [rows, allowance] = await Promise.all([
		clientsOverview(db, user.id),
		clientAllowance(db, user.id)
	]);
	return {
		clients: rows.map(({ lastLeadAt, ...c }) => ({
			...c,
			host: c.websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''),
			lastLead: lastLeadAt ? { ago: timeAgo(lastLeadAt, now), ist: formatIst(lastLeadAt) } : null
		})),
		totals: {
			leadsThisMonth: rows.reduce((n, c) => n + c.leadsThisMonth, 0),
			unread: rows.reduce((n, c) => n + c.unread, 0)
		},
		allowance: { ...allowance, limit: Number.isFinite(allowance.limit) ? allowance.limit : null },
		nextPlan:
			allowance.plan === 'free'
				? PLANS.freelancer
				: allowance.plan === 'freelancer'
					? PLANS.agency
					: null
	};
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const user = requireUser(locals);
		const form = await request.formData();
		const values = Object.fromEntries(
			['name', 'websiteUrl', 'contactEmail'].map((k) => [k, String(form.get(k) ?? '')])
		);
		const parsed = clientSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });

		const db = getDb();
		// shortcut: check-then-insert can let two simultaneous creates pass the limit by one; fine at
		// these volumes. Upgrade to a guarded INSERT … SELECT … WHERE count < limit if it ever matters.
		const allowance = await clientAllowance(db, user.id);
		if (!allowance.allowed) return fail(403, { values, limitReached: true });

		const [client] = await db
			.insert(clients)
			.values({ ...parsed.data, userId: user.id })
			.returning({ id: clients.id });
		redirect(303, `/app/clients/${client!.id}`);
	}
};
