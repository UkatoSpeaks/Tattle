// Dashboard layout data. The session gate itself is in hooks.server.ts, which also covers form
// actions (they don't run layout loads); every page load/action still calls requireUser().
import { PLANS } from '@doorman/shared';
import { getDb } from '#lib/server/db.ts';
import { usageThisMonth } from '#lib/server/leads.ts';
import { getUserPlan } from '#lib/server/limits.ts';
import { requireUser } from '#lib/server/ownership.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const db = getDb();
	const plan = await getUserPlan(db, user.id);
	const usage = await usageThisMonth(db, user.id, plan);
	return {
		user: { email: user.email, name: user.name, plan, planName: PLANS[plan].name },
		usage: { used: usage.used, limit: Number.isFinite(usage.limit) ? usage.limit : null }
	};
};
