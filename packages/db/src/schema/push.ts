// Web push subscriptions: a freelancer's device (userId) or a client's inbox-link device (inboxLinkId).
import { sql } from 'drizzle-orm';
import { check, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { inboxLinks } from './inbox-links';
import { users } from './users';

export const pushSubscriptions = pgTable(
	'push_subscriptions',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
		inboxLinkId: uuid('inbox_link_id').references(() => inboxLinks.id, { onDelete: 'cascade' }),
		endpoint: text('endpoint').notNull().unique(),
		p256dh: text('p256dh').notNull(),
		auth: text('auth').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	// Exactly one owner: a freelancer's device or a client inbox-link device.
	(t) => [
		check('push_subscriptions_one_owner', sql`num_nonnulls(${t.userId}, ${t.inboxLinkId}) = 1`)
	]
);
