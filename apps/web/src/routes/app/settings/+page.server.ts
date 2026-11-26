// Account settings: brand shown on client reports.
import { schema } from '@doorman/db';
import { fail } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { getDb } from '#lib/server/db.ts';
import { requireUser } from '#lib/server/ownership.ts';
import { brandSchema, fieldErrors } from '#lib/server/schemas.ts';
import type { Actions, PageServerLoad } from './$types';

const { users } = schema;

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const [row] = await getDb()
		.select({ brandName: users.brandName, brandLogoUrl: users.brandLogoUrl, email: users.email })
		.from(users)
		.where(eq(users.id, user.id));
	return { brand: row ?? { brandName: null, brandLogoUrl: null, email: user.email } };
};

export const actions: Actions = {
	brand: async ({ request, locals }) => {
		const user = requireUser(locals);
		const data = await request.formData();
		const values = {
			brandName: String(data.get('brandName') ?? ''),
			brandLogoUrl: String(data.get('brandLogoUrl') ?? '')
		};
		const parsed = brandSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });
		await getDb().update(users).set(parsed.data).where(eq(users.id, user.id));
		return { saved: true };
	}
};
