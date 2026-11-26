// Razorpay subscription state per user.
import { SUBSCRIPTION_STATUSES } from '@doorman/shared';
import { index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { planEnum, users } from './users';

export const subscriptionStatusEnum = pgEnum('subscription_status', SUBSCRIPTION_STATUSES);

export const subscriptions = pgTable(
	'subscriptions',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		plan: planEnum('plan').notNull(),
		razorpaySubscriptionId: text('razorpay_subscription_id').notNull().unique(),
		status: subscriptionStatusEnum('status').notNull(),
		currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.notNull()
			.defaultNow()
			.$onUpdate(() => new Date())
	},
	(t) => [index('subscriptions_user_id_idx').on(t.userId)]
);
