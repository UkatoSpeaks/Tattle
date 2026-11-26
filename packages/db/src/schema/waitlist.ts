// Pre-launch waitlist. Only email is required at signup (lowercased + trimmed by the web app's Zod schema);
// name and the two research answers are optional follow-ups asked after joining.
import { CHARGES_MAINTENANCE, SITES_MANAGED } from '@doorman/shared';
import { integer, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const sitesManagedEnum = pgEnum('sites_managed', SITES_MANAGED);
export const chargesMaintenanceEnum = pgEnum('charges_maintenance', CHARGES_MAINTENANCE);

export const waitlist = pgTable('waitlist', {
	id: uuid('id').primaryKey().defaultRandom(),
	email: text('email').notNull().unique(),
	name: text('name'),
	sitesManaged: sitesManagedEnum('sites_managed'),
	chargesMaintenance: chargesMaintenanceEnum('charges_maintenance'),
	source: text('source'),
	// Identity column: concurrent signups can never get the same number.
	position: integer('position').generatedAlwaysAsIdentity().notNull().unique(),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});
