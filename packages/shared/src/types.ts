// Shared domain types used across web and worker.
// TODO: derive row types from @doorman/db schema where possible.
export type PlanId = 'free' | 'freelancer' | 'agency';
export type SiteStatus = 'up' | 'down' | 'unknown';

export const PLAN_IDS = ['free', 'freelancer', 'agency'] as const satisfies readonly PlanId[];
export const MONITOR_STATUSES = ['up', 'down', 'unknown'] as const satisfies readonly SiteStatus[];
// Razorpay subscription lifecycle states.
export const SUBSCRIPTION_STATUSES = [
	'created',
	'authenticated',
	'active',
	'pending',
	'halted',
	'cancelled',
	'completed',
	'expired'
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];
