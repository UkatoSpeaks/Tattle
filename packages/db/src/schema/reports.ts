// Monthly client reports (/r/[token]); `data` is a frozen snapshot so old reports never change.
import { jsonb, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import { clients } from './clients';

export const reports = pgTable(
	'reports',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		clientId: uuid('client_id')
			.notNull()
			.references(() => clients.id, { onDelete: 'cascade' }),
		month: text('month').notNull(), // 'YYYY-MM'
		token: text('token').notNull().unique(),
		data: jsonb('data').$type<Record<string, unknown>>().notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [unique('reports_client_id_month_unique').on(t.clientId, t.month)]
);
