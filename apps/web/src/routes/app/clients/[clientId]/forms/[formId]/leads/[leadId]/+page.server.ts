// One lead. Resolved via requireLead (lead → form → client → user). Opening it marks it read.
import { redirect } from '@sveltejs/kit';
import { getDb } from '#lib/server/db.ts';
import { formatIst } from '#lib/server/intake/util.ts';
import { deleteLead, markNotSpam, markRead, markSpam } from '#lib/server/leads.ts';
import { leadFields } from '#lib/server/leads-preview.ts';
import { getUserPlan } from '#lib/server/limits.ts';
import { requireLead, requireUser } from '#lib/server/ownership.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requireUser(locals);
	const db = getDb();
	const { lead, form, client } = await requireLead(
		db,
		user.id,
		params.clientId,
		params.formId,
		params.leadId
	);
	if (!lead.locked && !lead.readAt) await markRead(db, lead.id);
	return {
		client: { id: client.id, name: client.name },
		form: { id: form.id, name: form.name },
		lead: {
			id: lead.id,
			isSpam: lead.isSpam,
			spamReason: lead.spamReason,
			locked: lead.locked,
			receivedIst: formatIst(lead.createdAt),
			referrer: lead.locked ? null : lead.referrer,
			alert: lead.notifiedAt
				? { sent: true as const, to: lead.notifiedTo, atIst: formatIst(lead.notifiedAt) }
				: lead.notifyError
					? { sent: false as const, error: lead.notifyError }
					: null,
			// Locked leads never send their contents to the browser.
			fields: lead.locked ? null : leadFields(lead.data)
		}
	};
};

const formPath = (p: { clientId: string; formId: string }) =>
	`/app/clients/${p.clientId}/forms/${p.formId}`;

export const actions: Actions = {
	delete: async ({ locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const { lead } = await requireLead(db, user.id, params.clientId, params.formId, params.leadId);
		await deleteLead(db, lead.id);
		redirect(303, `${formPath(params)}${lead.isSpam ? '?tab=spam' : ''}`);
	},
	spam: async ({ locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const { lead } = await requireLead(db, user.id, params.clientId, params.formId, params.leadId);
		await markSpam(db, lead.id);
		return { moved: 'spam' as const };
	},
	notSpam: async ({ locals, params }) => {
		const user = requireUser(locals);
		const db = getDb();
		const { lead } = await requireLead(db, user.id, params.clientId, params.formId, params.leadId);
		await markNotSpam(db, {
			leadId: lead.id,
			userId: user.id,
			plan: await getUserPlan(db, user.id)
		});
		return { moved: 'leads' as const };
	}
};
