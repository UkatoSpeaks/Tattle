// Monthly submission counter per user, checked against the plan's lead limit.
import { integer, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
import { users } from './users';

export const usage = pgTable(
	'usage',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		month: text('month').notNull(), // 'YYYY-MM'
		submissionCount: integer('submission_count').notNull().default(0)
	},
	(t) => [primaryKey({ columns: [t.userId, t.month] })]
);
