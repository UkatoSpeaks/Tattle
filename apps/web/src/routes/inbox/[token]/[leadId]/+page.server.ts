// PUBLIC read-only lead detail inside a client inbox. The lead must belong to this link's client and be
// a real, unlocked lead; anything else gets the same neutral 404.
import { redirect } from '@sveltejs/kit';
import { getDb } from '#lib/server/db.ts';
import { getInboxLead, resolveInbox, unavailable } from '#lib/server/inbox/index.ts';
import { formatIst } from '#lib/server/intake/util.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, cookies }) => {
	const db = getDb();
	const { row, unlocked, brand } = await resolveInbox(db, params.token, cookies);
	if (!unlocked) redirect(303, `/inbox/${params.token}`);
	const lead = (await getInboxLead(db, row.clientId, params.leadId)) ?? unavailable();
	return {
		brand,
		clientName: row.clientName,
		lead: { receivedIst: formatIst(lead.createdAt), fields: lead.fields }
	};
};
