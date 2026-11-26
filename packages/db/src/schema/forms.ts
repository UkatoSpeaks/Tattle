// A form endpoint. publicId goes in the client site's form action: {PUBLIC_BASE_URL}/f/{publicId}.
import { sql } from 'drizzle-orm';
import { boolean, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { clients } from './clients';

export const forms = pgTable(
	'forms',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		clientId: uuid('client_id')
			.notNull()
			.references(() => clients.id, { onDelete: 'cascade' }),
		// 12 URL-safe chars from crypto randomness (see apps/web/src/lib/server/ids.ts).
		publicId: text('public_id').notNull().unique(),
		name: text('name').notNull(),
		// Hostnames allowed to submit (e.g. "sharmadental.in"). Empty = any.
		allowedDomains: text('allowed_domains')
			.array()
			.notNull()
			.default(sql`'{}'::text[]`),
		redirectUrl: text('redirect_url'),
		turnstileEnabled: boolean('turnstile_enabled').notNull().default(false),
		notifyEmail: boolean('notify_email').notNull().default(true),
		notifyPush: boolean('notify_push').notNull().default(true),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('forms_client_id_idx').on(t.clientId)]
);
