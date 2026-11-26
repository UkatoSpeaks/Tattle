// Email alert for a new lead. Runs via waitUntil after the visitor already has their response.
// Only real, unlocked leads on forms with "Email" switched on. Outcome is stored on the lead
// (notified_at + notified_to, or notify_error) so the dashboard can show it.
import { PUBLIC_BASE_URL } from '$app/env/public';
import { schema } from '@doorman/db';
import { and, count, eq, gte } from 'drizzle-orm';
import { getDb } from '../db.ts';
import { formatIst } from '../intake/util.ts';
import { leadFields, leadPreview } from '../leads-preview.ts';
import { sendEmail } from './email.ts';
import {
	chooseRecipient,
	isThrottled,
	leadEmail,
	MAX_ALERTS_PER_FORM_PER_HOUR,
	withRetry
} from './lead-email.ts';

const { submissions, forms, clients, users } = schema;

export async function notifySubmission(submissionId: string): Promise<void> {
	const db = getDb();
	const [row] = await db
		.select({
			lead: submissions,
			form: { id: forms.id, name: forms.name, notifyEmail: forms.notifyEmail },
			client: { id: clients.id, name: clients.name, contactEmail: clients.contactEmail },
			owner: { email: users.email, brandName: users.brandName }
		})
		.from(submissions)
		.innerJoin(forms, eq(submissions.formId, forms.id))
		.innerJoin(clients, eq(forms.clientId, clients.id))
		.innerJoin(users, eq(clients.userId, users.id))
		.where(eq(submissions.id, submissionId));
	if (!row || row.lead.isSpam || row.lead.locked || row.lead.notifiedAt || !row.form.notifyEmail)
		return;

	const record = (values: Partial<typeof submissions.$inferInsert>) =>
		db.update(submissions).set(values).where(eq(submissions.id, submissionId));

	// Flood brake: a bot or a viral form can't bury the client's inbox. Leads are still saved.
	const [recent] = await db
		.select({ n: count() })
		.from(submissions)
		.where(
			and(
				eq(submissions.formId, row.form.id),
				gte(submissions.notifiedAt, new Date(Date.now() - 3_600_000))
			)
		);
	if (isThrottled(recent?.n ?? 0)) {
		await record({
			notifyError: `Not emailed: over ${MAX_ALERTS_PER_FORM_PER_HOUR} alerts this hour for this form`
		});
		return;
	}

	const { to, mode } = chooseRecipient(row.client.contactEmail, row.owner.email);
	const email = leadEmail({
		mode,
		clientName: row.client.name,
		formName: row.form.name,
		brandName: row.owner.brandName,
		who: leadPreview(row.lead.data).title,
		fields: leadFields(row.lead.data),
		referrer: row.lead.referrer,
		receivedIst: formatIst(row.lead.createdAt),
		leadUrl: `${PUBLIC_BASE_URL}/app/clients/${row.client.id}/forms/${row.form.id}/leads/${row.lead.id}`
	});

	const error = await withRetry(() => sendEmail({ to, ...email }));
	if (error) {
		console.error(`[notify] lead ${submissionId}: email to ${to} failed: ${error}`);
		await record({ notifyError: `Email to ${to} failed: ${error}` });
	} else {
		await record({ notifiedAt: new Date(), notifiedTo: to, notifyError: null });
	}
}
