// Leads caught by a form, including spam-flagged ones.
import { boolean, index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { forms } from './forms';

export const submissions = pgTable(
	'submissions',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		formId: uuid('form_id')
			.notNull()
			.references(() => forms.id, { onDelete: 'cascade' }),
		data: jsonb('data').$type<Record<string, unknown>>().notNull(),
		isSpam: boolean('is_spam').notNull().default(false),
		spamReason: text('spam_reason'),
		// Salted hash only; raw IPs are never stored.
		ipHash: text('ip_hash'),
		userAgent: text('user_agent'),
		referrer: text('referrer'),
		// True when received over the plan's monthly limit: stored, but hidden until upgrade.
		locked: boolean('locked').notNull().default(false),
		readAt: timestamp('read_at', { withTimezone: true }),
		// Email alert outcome: when it was sent and to whom, or why it wasn't.
		notifiedAt: timestamp('notified_at', { withTimezone: true }),
		notifiedTo: text('notified_to'),
		notifyError: text('notify_error'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('submissions_form_id_created_at_idx').on(t.formId, t.createdAt.desc())]
);
