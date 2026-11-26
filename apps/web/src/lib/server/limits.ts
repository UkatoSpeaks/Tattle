// Plan limit checks. Plans live in @doorman/shared (single source of truth with the landing page).
import { PLANS, type PlanId } from '@doorman/shared';
import { schema, type Db } from '@doorman/db';
import { count, eq } from 'drizzle-orm';

const { users, clients } = schema;

/** Read fresh from the DB (not the session) so upgrades/downgrades apply immediately. */
export async function getUserPlan(db: Db, userId: string): Promise<PlanId> {
	const [row] = await db.select({ plan: users.plan }).from(users).where(eq(users.id, userId));
	return row?.plan ?? 'free';
}

export async function clientAllowance(db: Db, userId: string) {
	const plan = await getUserPlan(db, userId);
	const [row] = await db.select({ n: count() }).from(clients).where(eq(clients.userId, userId));
	const used = row?.n ?? 0;
	const limit = PLANS[plan].clients;
	return { plan, planName: PLANS[plan].name, used, limit, allowed: used < limit };
}
