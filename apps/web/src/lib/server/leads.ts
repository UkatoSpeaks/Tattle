// Lead queries for the dashboard. Callers must resolve the form/client via ownership.ts first;
// these functions take already-authorised ids.
import { PLANS, type PlanId } from '@doorman/shared';
import { schema, type Db } from '@doorman/db';
import { and, count, desc, eq, gte, inArray, isNull, sql } from 'drizzle-orm';
import { istMonth, istMonthStart } from './intake/util.ts';
import { leadPreview } from './leads-preview.ts';

const { submissions, usage } = schema;
export const PAGE_SIZE = 25;

export async function listLeads(db: Db, formId: string, tab: 'leads' | 'spam', page: number) {
	const spam = tab === 'spam';
	const [rows, counts] = await Promise.all([
		db
			.select({
				id: submissions.id,
				data: submissions.data,
				createdAt: submissions.createdAt,
				readAt: submissions.readAt,
				locked: submissions.locked,
				spamReason: submissions.spamReason
			})
			.from(submissions)
			.where(and(eq(submissions.formId, formId), eq(submissions.isSpam, spam)))
			.orderBy(desc(submissions.createdAt))
			.limit(PAGE_SIZE)
			.offset((page - 1) * PAGE_SIZE),
		db
			.select({
				leads: sql<number>`count(*) filter (where not ${submissions.isSpam})`.mapWith(Number),
				spam: sql<number>`count(*) filter (where ${submissions.isSpam})`.mapWith(Number),
				unread:
					sql<number>`count(*) filter (where not ${submissions.isSpam} and ${submissions.readAt} is null and not ${submissions.locked})`.mapWith(
						Number
					)
			})
			.from(submissions)
			.where(eq(submissions.formId, formId))
	]);
	return {
		// Locked leads never send their data to the browser: the preview is withheld server-side.
		items: rows.map(({ data, ...r }) => ({ ...r, preview: r.locked ? null : leadPreview(data) })),
		counts: counts[0] ?? { leads: 0, spam: 0, unread: 0 }
	};
}

export async function usageThisMonth(db: Db, userId: string, plan: PlanId) {
	const [row] = await db
		.select({ n: usage.submissionCount })
		.from(usage)
		.where(and(eq(usage.userId, userId), eq(usage.month, istMonth())));
	const limit = PLANS[plan].submissionsPerMonth;
	return { used: row?.n ?? 0, limit };
}

/** Non-spam lead counts per form (all time) and for the client this month. */
export async function clientLeadCounts(db: Db, formIds: string[]) {
	if (formIds.length === 0) return { perForm: {} as Record<string, number>, thisMonth: 0 };
	const since = istMonthStart();
	const [perForm, month] = await Promise.all([
		db
			.select({ formId: submissions.formId, n: count() })
			.from(submissions)
			.where(and(inArray(submissions.formId, formIds), eq(submissions.isSpam, false)))
			.groupBy(submissions.formId),
		db
			.select({ n: count() })
			.from(submissions)
			.where(
				and(
					inArray(submissions.formId, formIds),
					eq(submissions.isSpam, false),
					gte(submissions.createdAt, since)
				)
			)
	]);
	return {
		perForm: Object.fromEntries(perForm.map((r) => [r.formId, r.n])),
		thisMonth: month[0]?.n ?? 0
	};
}

/** Everything exportable for a form: real leads only, never locked ones (that would bypass the limit). */
export function exportableLeads(db: Db, formId: string) {
	return db
		.select({
			data: submissions.data,
			createdAt: submissions.createdAt,
			referrer: submissions.referrer
		})
		.from(submissions)
		.where(
			and(
				eq(submissions.formId, formId),
				eq(submissions.isSpam, false),
				eq(submissions.locked, false)
			)
		)
		.orderBy(desc(submissions.createdAt));
}

export const markRead = (db: Db, leadId: string) =>
	db
		.update(submissions)
		.set({ readAt: new Date() })
		.where(and(eq(submissions.id, leadId), isNull(submissions.readAt)));

/**
 * "Not spam": the lead now counts toward this month's usage (and is locked if that puts the owner over
 * their limit), in one statement. Otherwise moving spam out would be a way around the monthly limit.
 */
export async function markNotSpam(db: Db, input: { leadId: string; userId: string; plan: PlanId }) {
	const limit = PLANS[input.plan].submissionsPerMonth;
	const cap = Number.isFinite(limit) ? limit : 2_147_483_647;
	await db.execute(sql`
		WITH counted AS (
			INSERT INTO usage (user_id, month, submission_count) VALUES (${input.userId}, ${istMonth()}, 1)
			ON CONFLICT (user_id, month) DO UPDATE SET submission_count = usage.submission_count + 1
			RETURNING submission_count
		)
		UPDATE submissions SET is_spam = false, spam_reason = null, locked = counted.submission_count > ${cap}
		FROM counted
		WHERE submissions.id = ${input.leadId} AND submissions.is_spam = true`);
}

export const markSpam = (db: Db, leadId: string) =>
	db
		.update(submissions)
		.set({ isSpam: true, spamReason: 'marked as spam by you' })
		.where(eq(submissions.id, leadId));

export const deleteLead = (db: Db, leadId: string) =>
	db.delete(submissions).where(eq(submissions.id, leadId));
