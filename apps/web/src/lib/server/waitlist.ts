// Waitlist persistence.
import { schema, type Db } from '@doorman/db';
import { and, eq, isNull } from 'drizzle-orm';
import type { DetailsInput, JoinInput } from './waitlist-schema';

const { waitlist } = schema;

async function findByEmail(db: Db, email: string) {
	const [row] = await db
		.select({ id: waitlist.id, position: waitlist.position })
		.from(waitlist)
		.where(eq(waitlist.email, email));
	return row;
}

/** Returns the person's position; `id` only for a brand-new signup (it unlocks the one-time follow-up). */
export async function joinWaitlist(db: Db, input: JoinInput) {
	// Check first so duplicates don't consume identity values (keeps positions gap-free in practice).
	const existing = await findByEmail(db, input.email);
	if (existing) return { position: existing.position, existing: true, id: null };

	const [row] = await db
		.insert(waitlist)
		.values(input)
		.onConflictDoNothing({ target: waitlist.email })
		.returning({ id: waitlist.id, position: waitlist.position });
	if (row) return { position: row.position, existing: false, id: row.id };

	// Lost a race with a concurrent signup for the same email.
	const raced = await findByEmail(db, input.email);
	if (!raced) throw new Error('Waitlist insert conflicted but no row found');
	return { position: raced.position, existing: true, id: null };
}

/**
 * Saves the optional follow-up answers once. Only rows with no answers yet are updated, so a leaked id
 * can't be used to overwrite someone's answers later. Returns the position, or null if nothing matched.
 */
export async function saveWaitlistDetails(db: Db, { id, ...details }: DetailsInput) {
	const [row] = await db
		.update(waitlist)
		.set(details)
		.where(
			and(
				eq(waitlist.id, id),
				isNull(waitlist.name),
				isNull(waitlist.sitesManaged),
				isNull(waitlist.chargesMaintenance)
			)
		)
		.returning({ position: waitlist.position });
	return row?.position ?? null;
}
