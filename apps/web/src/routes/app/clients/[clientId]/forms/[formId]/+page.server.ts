// Form detail: link + snippets, settings. Resolved through requireForm (form → client → user).
import { PUBLIC_BASE_URL } from '$app/env/public';
import { schema } from '@doorman/db';
import { fail } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { getDb } from '#lib/server/db.ts';
import { requireForm, requireUser } from '#lib/server/ownership.ts';
import { fieldErrors, formSettingsSchema } from '#lib/server/schemas.ts';
import type { Actions, PageServerLoad } from './$types';

const { forms } = schema;

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requireUser(locals);
	const { form, client } = await requireForm(getDb(), user.id, params.clientId, params.formId);
	return {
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
