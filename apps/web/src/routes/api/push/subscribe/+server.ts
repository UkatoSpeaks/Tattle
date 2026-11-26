// Saves a web push subscription for the signed-in user.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// TODO: require session, validate body, upsert into push_subscriptions.
export const POST: RequestHandler = async () => {
	error(501, 'Not implemented');
};
