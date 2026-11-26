// Downtime incidents raised by the worker for a monitor.
import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { monitors } from './monitors';

export const incidents = pgTable(
	'incidents',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		monitorId: uuid('monitor_id')
			.notNull()
			.references(() => monitors.id, { onDelete: 'cascade' }),
		startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
		resolvedAt: timestamp('resolved_at', { withTimezone: true }),
		cause: text('cause')
	},
	(t) => [index('incidents_monitor_id_started_at_idx').on(t.monitorId, t.startedAt.desc())]
);
