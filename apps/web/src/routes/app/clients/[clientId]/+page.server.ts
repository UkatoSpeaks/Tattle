// One client: edit/delete it, and create/rename/delete its forms. Every load/action resolves the
// client through requireClient (and forms through requireForm), so other users' ids 404.
import { schema } from '@doorman/db';
import { fail, redirect } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import { getDb } from '#lib/server/db.ts';
import { newPublicId } from '#lib/server/ids.ts';
import { clientLeadCounts } from '#lib/server/leads.ts';
import { requireClient, requireForm, requireUser } from '#lib/server/ownership.ts';
import { clientSchema, fieldErrors, formNameSchema } from '#lib/server/schemas.ts';
import type { Actions, PageServerLoad } from './$types';

const { clients, forms } = schema;

const isUniqueViolation = (err: unknown) =>
	JSON.stringify(err, Object.getOwnPropertyNames(err ?? {})).includes('23505') ||
	String((err as { cause?: unknown })?.cause ?? err).includes('duplicate key');

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requireUser(locals);
	const db = getDb();
	const client = await requireClient(db, user.id, params.clientId);
	const list = await db
		.select({
			id: forms.id,
			name: forms.name,
			publicId: forms.publicId,
			createdAt: forms.createdAt
		})
		.from(forms)
		.where(eq(forms.clientId, client.id))
		.orderBy(asc(forms.createdAt));
	const counts = await clientLeadCounts(
		db,
		list.map((f) => f.id)
	);
	return {
		client,
		forms: list.map((f) => ({ ...f, leadCount: counts.perForm[f.id] ?? 0 })),
		leadsThisMonth: counts.thisMonth
	};
};

export const actions: Actions = {
	update: async ({ request, locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const client = await requireClient(db, user.id, params.clientId);
		const form = await request.formData();
		const values = Object.fromEntries(
			['name', 'websiteUrl', 'contactEmail'].map((k) => [k, String(form.get(k) ?? '')])
		);
		const parsed = clientSchema.safeParse(values);
		if (!parsed.success)
			return fail(400, { action: 'update', values, errors: fieldErrors(parsed.error) });
		await db.update(clients).set(parsed.data).where(eq(clients.id, client.id));
		return { action: 'update', saved: true };
	},

	delete: async ({ locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const client = await requireClient(db, user.id, params.clientId);
		await db.delete(clients).where(eq(clients.id, client.id)); // forms, leads, links cascade
		redirect(303, '/app');
	},

	createForm: async ({ request, locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const client = await requireClient(db, user.id, params.clientId);
		const name = String((await request.formData()).get('name') ?? '');
		const parsed = formNameSchema.safeParse({ name });
		if (!parsed.success)
			return fail(400, { action: 'createForm', name, errors: fieldErrors(parsed.error) });

		// 72 random bits make a collision vanishingly rare; retry once anyway rather than 500.
		const insert = () =>
			db
				.insert(forms)
				.values({ clientId: client.id, name: parsed.data.name, publicId: newPublicId() })
				.returning({ id: forms.id });
		const [created] = await insert().catch((err) =>
			isUniqueViolation(err) ? insert() : Promise.reject(err)
		);
		redirect(303, `/app/clients/${client.id}/forms/${created!.id}`);
	},

	renameForm: async ({ request, locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const data = await request.formData();
		const formId = String(data.get('formId') ?? '');
		const { form } = await requireForm(db, user.id, params.clientId, formId);
		const name = String(data.get('name') ?? '');
		const parsed = formNameSchema.safeParse({ name });
		if (!parsed.success)
			return fail(400, { action: 'renameForm', formId, name, errors: fieldErrors(parsed.error) });
		await db.update(forms).set({ name: parsed.data.name }).where(eq(forms.id, form.id));
		return { action: 'renameForm', formId, saved: true };
	},

	deleteForm: async ({ request, locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const formId = String((await request.formData()).get('formId') ?? '');
		const { form } = await requireForm(db, user.id, params.clientId, formId);
		await db.delete(forms).where(eq(forms.id, form.id));
		return { action: 'deleteForm', deleted: true };
	}
};
