// One client: edit/delete it, and create/rename/delete its forms. Every load/action resolves the
// client through requireClient (and forms through requireForm), so other users' ids 404.
import { PUBLIC_BASE_URL } from '$app/env/public';
import { schema } from '@doorman/db';
import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { getDb } from '#lib/server/db.ts';
import { newPublicId } from '#lib/server/ids.ts';
import { formatIst } from '#lib/server/intake/util.ts';
import { clientActivity } from '#lib/server/leads.ts';
import { timeAgo } from '#lib/time.ts';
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
	const { forms: formRows, recent } = await clientActivity(db, client.id);
	const now = new Date();
	const lastLeadAt = formRows.reduce<Date | null>(
		(max, f) => (f.lastLeadAt && (!max || f.lastLeadAt > max) ? f.lastLeadAt : max),
		null
	);
	return {
		client,
		host: client.websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''),
		formLinkBase: `${PUBLIC_BASE_URL}/f/`,
		forms: formRows.map(({ lastLeadAt: at, ...f }) => ({
			...f,
			lastLead: at ? { ago: timeAgo(at, now), ist: formatIst(at) } : null
		})),
		recent: recent.map(({ createdAt, ...r }) => ({
			...r,
			ago: timeAgo(createdAt, now),
			ist: formatIst(createdAt)
		})),
		totals: {
			leadsThisMonth: formRows.reduce((n, f) => n + f.leadsThisMonth, 0),
			unread: formRows.reduce((n, f) => n + f.unread, 0),
			lastLeadAgo: lastLeadAt ? timeAgo(lastLeadAt, now) : null
		}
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
