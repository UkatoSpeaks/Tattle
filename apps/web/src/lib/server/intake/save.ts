// Persistence for public submissions. Scoped to exactly one form (CLAUDE.md rule 2).
import { PLANS } from '@doorman/shared';
import { schema, type Db } from '@doorman/db';
import { eq, sql } from 'drizzle-orm';
import type { Fields } from './parse-body.ts';

const { forms, clients, users, submissions } = schema;

export async function findFormByPublicId(db: Db, publicId: string) {
	if (!/^[A-Za-z0-9_-]{12}$/.test(publicId)) return null;
	const [row] = await db
		.select({
			id: forms.id,
			allowedDomains: forms.allowedDomains,
			redirectUrl: forms.redirectUrl,
			turnstileEnabled: forms.turnstileEnabled,
			userId: users.id,
			plan: users.plan
		})
		.from(forms)
		.innerJoin(clients, eq(forms.clientId, clients.id))
		.innerJoin(users, eq(clients.userId, users.id))
		.where(eq(forms.publicId, publicId));
	return row ?? null;
}

type Meta = { ipHash: string | null; userAgent: string | null; referrer: string | null };

/**
 * A real lead: bump this month's usage and insert the lead in ONE statement (the Neon HTTP driver has
 * no transactions), locking it when the new count is over the plan's limit. Leads are never dropped.
 */
export async function saveLead(
	db: Db,
	input: {
		formId: string;
		userId: string;
		plan: keyof typeof PLANS;
		month: string;
		data: Fields;
	} & Meta
) {
	const limit = PLANS[input.plan].submissionsPerMonth;
	const cap = Number.isFinite(limit) ? limit : 2_147_483_647;
	const result = await db.execute<{ id: string; locked: boolean }>(sql`
		WITH counted AS (
			INSERT INTO usage (user_id, month, submission_count) VALUES (${input.userId}, ${input.month}, 1)
			ON CONFLICT (user_id, month) DO UPDATE SET submission_count = usage.submission_count + 1
			RETURNING submission_count
		)
		INSERT INTO submissions (form_id, data, is_spam, ip_hash, user_agent, referrer, locked)
		SELECT ${input.formId}, ${JSON.stringify(input.data)}::jsonb, false, ${input.ipHash}, ${input.userAgent},
			${input.referrer}, counted.submission_count > ${cap}
		FROM counted
		RETURNING id, locked`);
	const row = result.rows[0];
	if (!row) throw new Error('lead insert returned no row');
	return row;
}

/** Spam is kept (reviewable, can be marked "Not spam") but never counts toward usage. */
export async function saveSpam(
	db: Db,
	input: { formId: string; data: Fields; reason: string } & Meta
) {
	const [row] = await db
		.insert(submissions)
		.values({
			formId: input.formId,
			data: input.data,
			isSpam: true,
			spamReason: input.reason,
			ipHash: input.ipHash,
			userAgent: input.userAgent,
			referrer: input.referrer
		})
		.returning({ id: submissions.id });
	return row!;
}
