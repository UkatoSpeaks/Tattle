// CSV export of a form's leads (Freelancer/Agency per plans.ts csvExport). Real, unlocked leads only:
// exporting locked leads would bypass the monthly limit. UTF-8 with BOM so Excel shows Hindi text right.
import { PLANS } from '@doorman/shared';
import { error } from '@sveltejs/kit';
import { getDb } from '#lib/server/db.ts';
import { csvRow, formatIst } from '#lib/server/intake/util.ts';
import { exportableLeads } from '#lib/server/leads.ts';
import { getUserPlan } from '#lib/server/limits.ts';
import { requireForm, requireUser } from '#lib/server/ownership.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) => {
	const user = requireUser(locals);
	const db = getDb();
	const { form, client } = await requireForm(db, user.id, params.clientId, params.formId);
	if (!PLANS[await getUserPlan(db, user.id)].csvExport)
		error(403, 'CSV export is on the Freelancer and Agency plans.');

	const rows = await exportableLeads(db, form.id);
	const keys: string[] = [];
	// Columns in the order fields first appeared (oldest lead first), so they follow the form's own order.
	for (const r of [...rows].reverse())
		for (const k of Object.keys(r.data)) if (!keys.includes(k)) keys.push(k);
	const lines = [
		csvRow(['Received (IST)', ...keys, 'Sent from page']),
		...rows.map((r) => csvRow([formatIst(r.createdAt), ...keys.map((k) => r.data[k]), r.referrer]))
	];
	const name = `${client.name}-${form.name}-leads`
		.replace(/[^\w-]+/g, '-')
		.replace(/-+/g, '-')
		.toLowerCase();
	return new Response(`﻿${lines.join('\r\n')}\r\n`, {
		headers: {
			'content-type': 'text/csv; charset=utf-8',
			'content-disposition': `attachment; filename="${name}.csv"`,
			'cache-control': 'private, no-store'
		}
	});
};
