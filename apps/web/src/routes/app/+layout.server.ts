// Dashboard layout data. The session gate itself is in hooks.server.ts, which also covers form
// actions (they don't run layout loads); every page load/action still calls requireUser().
import { PLANS } from '@doorman/shared';
import { requireUser } from '#lib/server/ownership.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	const user = requireUser(locals);
	const plan =
		(user.plan as keyof typeof PLANS) in PLANS ? (user.plan as keyof typeof PLANS) : 'free';
	return { user: { email: user.email, name: user.name, plan, planName: PLANS[plan].name } };
};
