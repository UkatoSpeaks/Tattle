// Form detail: link + snippets, settings. Resolved through requireForm (form → client → user).
import { PUBLIC_BASE_URL } from '$app/env/public';
import { schema } from '@doorman/db';
import { fail } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { PLANS } from '@doorman/shared';
import { getDb } from '#lib/server/db.ts';
import { formatIst } from '#lib/server/intake/util.ts';
import { listLeads, PAGE_SIZE } from '#lib/server/leads.ts';
import { getUserPlan } from '#lib/server/limits.ts';
import { requireForm, requireUser } from '#lib/server/ownership.ts';
import { fieldErrors, formSettingsSchema } from '#lib/server/schemas.ts';
import type { Actions, PageServerLoad } from './$types';

const { forms } = schema;

export const load: PageServerLoad = async ({ locals, params, url }) => {
	const user = requireUser(locals);
	const db = getDb();
	const { form, client } = await requireForm(db, user.id, params.clientId, params.formId);
	const tab: 'leads' | 'spam' = url.searchParams.get('tab') === 'spam' ? 'spam' : 'leads';
	const page = Math.max(
		1,
		Math.min(10_000, Number.parseInt(url.searchParams.get('page') ?? '1', 10) || 1)
	);
	const [{ items, counts }, plan] = await Promise.all([
		listLeads(db, form.id, tab, page),
		getUserPlan(db, user.id)
	]);
	const total = tab === 'spam' ? counts.spam : counts.leads;
	return {
		leads: {
			tab,
			page,
			pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
			items: items.map(({ createdAt, ...i }) => ({ ...i, createdAtIst: formatIst(createdAt) })),
			counts,
			csv: {
				allowed: PLANS[plan].csvExport,
				nextPlanName: PLANS[plan].csvExport ? null : PLANS.freelancer.name
			}
		},
		form,
		client: {
			id: client.id,
			name: client.name,
			websiteUrl: client.websiteUrl,
			contactEmail: client.contactEmail
		},
		formUrl: `${PUBLIC_BASE_URL}/f/${form.publicId}`
	};
};

export const actions: Actions = {
	settings: async ({ request, locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const { form } = await requireForm(db, user.id, params.clientId, params.formId);
		const data = await request.formData();
		const values = {
			allowedDomains: String(data.get('allowedDomains') ?? ''),
			redirectUrl: String(data.get('redirectUrl') ?? ''),
			notifyEmail: data.get('notifyEmail'),
			notifyPush: data.get('notifyPush')
		};
		const parsed = formSettingsSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });
		await db.update(forms).set(parsed.data).where(eq(forms.id, form.id));
		return { saved: true };
	}
};
