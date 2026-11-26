// Maps Doorman plans to Razorpay plan ids.
import type { PlanId } from '@doorman/shared';

// TODO: fill in Razorpay plan ids (per environment).
export const RAZORPAY_PLAN_IDS: Record<Exclude<PlanId, 'free'>, string> = {
	freelancer: '',
	agency: ''
};
