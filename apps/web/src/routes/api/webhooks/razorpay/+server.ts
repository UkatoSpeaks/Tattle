// Razorpay webhook: subscription activated / charged / halted / cancelled.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// TODO: verify X-Razorpay-Signature over the raw body FIRST, then update subscriptions idempotently.
export const POST: RequestHandler = async () => {
	error(501, 'Not implemented');
};
