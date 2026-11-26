// Ownership helpers. RULE (CLAUDE.md): every dashboard load and action resolves resources through
// these, so a client/form is only ever found via the signed-in user's id. Not yours → 404 (not 403),
// so the existence of other people's resources isn't revealed.
import { schema, type Db } from '@doorman/db';
import { error, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';

const { clients, forms, submissions } = schema;
const uuid = z.uuid();

export function requireUser(locals: App.Locals) {
	if (!locals.user) redirect(303, '/login');
	return locals.user;
}

function notFound(): never {
	error(404, 'Not found');
}

export async function requireClient(db: Db, userId: string, clientId: string) {
	if (!uuid.safeParse(clientId).success) notFound();
	const [client] = await db
		.select()
		.from(clients)
		.where(and(eq(clients.id, clientId), eq(clients.userId, userId)));
	return client ?? notFound();
}

/** form → client → user, in one query. */
export async function requireForm(db: Db, userId: string, clientId: string, formId: string) {
	if (!uuid.safeParse(clientId).success || !uuid.safeParse(formId).success) notFound();
	const [row] = await db
		.select({ form: forms, client: clients })
		.from(forms)
		.innerJoin(clients, eq(forms.clientId, clients.id))
		.where(and(eq(forms.id, formId), eq(forms.clientId, clientId), eq(clients.userId, userId)));
	return row ?? notFound();
}

/** lead → form → client → user, in one query. */
export async function requireLead(
	db: Db,
	userId: string,
	clientId: string,
	formId: string,
	leadId: string
) {
	if (![clientId, formId, leadId].every((id) => uuid.safeParse(id).success)) notFound();
	const [row] = await db
		.select({ lead: submissions, form: forms, client: clients })
		.from(submissions)
		.innerJoin(forms, eq(submissions.formId, forms.id))
		.innerJoin(clients, eq(forms.clientId, clients.id))
		.where(
			and(
				eq(submissions.id, leadId),
				eq(submissions.formId, formId),
				eq(forms.clientId, clientId),
				eq(clients.userId, userId)
			)
		);
	return row ?? notFound();
}
