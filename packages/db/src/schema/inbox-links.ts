// Private read-only lead inbox links shared with a client (/inbox/[token]).
import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { clients } from './clients';

export const inboxLinks = pgTable(
	'inbox_links',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		clientId: uuid('client_id')
			.notNull()
			.references(() => clients.id, { onDelete: 'cascade' }),
		// 32 URL-safe chars from crypto randomness.
		token: text('token').notNull().unique(),
		passwordHash: text('password_hash'),
		expiresAt: timestamp('expires_at', { withTimezone: true }),
		revokedAt: timestamp('revoked_at', { withTimezone: true }),
		lastOpenedAt: timestamp('last_opened_at', { withTimezone: true }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('inbox_links_client_id_idx').on(t.clientId)]
);
