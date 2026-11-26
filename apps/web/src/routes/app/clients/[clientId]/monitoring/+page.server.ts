// Placeholder page (built in a later task). Still resolves the client through the ownership check.
import { getDb } from '#lib/server/db.ts';
import { requireClient, requireUser } from '#lib/server/ownership.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requireUser(locals);
	const client = await requireClient(getDb(), user.id, params.clientId);
	return { client: { id: client.id, name: client.name } };
};
