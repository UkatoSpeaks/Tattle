// A monitored client site: uptime, SSL expiry, domain expiry. Checked by apps/worker.
import { MONITOR_STATUSES } from '@doorman/shared';
import {
	boolean,
	index,
	integer,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uuid
} from 'drizzle-orm/pg-core';
import { clients } from './clients';

export const monitorStatusEnum = pgEnum('monitor_status', MONITOR_STATUSES);

export const monitors = pgTable(
	'monitors',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		clientId: uuid('client_id')
			.notNull()
			.references(() => clients.id, { onDelete: 'cascade' }),
		url: text('url').notNull(),
		status: monitorStatusEnum('status').notNull().default('unknown'),
		lastCheckedAt: timestamp('last_checked_at', { withTimezone: true }),
		lastStatusCode: integer('last_status_code'),
		sslExpiresAt: timestamp('ssl_expires_at', { withTimezone: true }),
		domainExpiresAt: timestamp('domain_expires_at', { withTimezone: true }),
		paused: boolean('paused').notNull().default(false),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('monitors_client_id_idx').on(t.clientId)]
);
