// Landing page: captures ?ref / utm_source, handles the waitlist (works with and without JS).
// `join` takes just an email; `details` saves the optional follow-up answers once.
import { fail } from '@sveltejs/kit';
import { getDb } from '#lib/server/db.ts';
import { isHoneypotFilled } from '#lib/server/spam/honeypot.ts';
import { allowRequest } from '#lib/server/spam/rate-limit.ts';
import { joinWaitlist, saveWaitlistDetails } from '#lib/server/waitlist.ts';
import { parseDetailsForm, parseJoinForm } from '#lib/server/waitlist-schema.ts';
import type { WaitlistResult } from '#lib/waitlist.ts';
import type { Actions, PageServerLoad } from './$types';

const SAVE_FAILED =
	"We couldn't save that just now. Please try again in a minute, or email us and we'll add you by hand.";

export const load: PageServerLoad = ({ url }) => {
	const source = url.searchParams.get('ref') ?? url.searchParams.get('utm_source');
	return { source: source?.trim().slice(0, 100) || null };
};

export const actions: Actions = {
	join: async ({ request, getClientAddress }) => {
		const form = await request.formData();
		const placement = String(form.get('placement') ?? 'hero').slice(0, 20);
		const email = String(form.get('email') ?? '').slice(0, 254);
		const source = String(form.get('source') ?? '').slice(0, 100);
		const failure = (status: number, data: { message?: string; emailError?: string }) =>
			fail(status, {
				placement,
				ok: false as const,
				email,
				source,
				...data
			} satisfies WaitlistResult);

		if (isHoneypotFilled(form)) {
			return failure(400, { message: 'Something went wrong. Please try again.' });
		}
		if (!allowRequest(`waitlist:${getClientAddress()}`)) {
			return failure(429, {
				message: 'Too many attempts from this connection. Please wait a few minutes and try again.'
			});
		}

		const parsed = parseJoinForm(form);
		if (!parsed.success) {
			return failure(400, { emailError: parsed.error.issues[0]?.message });
		}

		try {
			const result = await joinWaitlist(getDb(), parsed.data);
			return { placement, ok: true as const, ...result } satisfies WaitlistResult;
		} catch (err) {
			console.error('waitlist insert failed', err);
			return failure(500, { message: SAVE_FAILED });
		}
	},

	details: async ({ request, getClientAddress }) => {
		const form = await request.formData();
		const placement = String(form.get('placement') ?? 'hero').slice(0, 20);
		// Position and id are echoed back (display / the person's own row) so the success state re-renders
		// without JS; the update itself only touches a row with no answers yet.
		const position = Number(form.get('position')) || 0;
		const id = String(form.get('id') ?? '').slice(0, 36);
		const base = { placement, ok: true as const, position, existing: false };
		const saved = () => ({ ...base, id: null, detailsSaved: true }) satisfies WaitlistResult;
		const retry = (detailsError: string) =>
			({ ...base, id: id || null, detailsError }) satisfies WaitlistResult;

		if (isHoneypotFilled(form)) return saved();
		if (!allowRequest(`waitlist:${getClientAddress()}`)) {
			return retry('Too many attempts from this connection. Wait a few minutes, then try again.');
		}

		const parsed = parseDetailsForm(form);
		if (!parsed.success)
			return retry("Something in those answers didn't look right. Please try again.");

		try {
			// null = nothing to update (already answered): from the visitor's side that's still saved.
			await saveWaitlistDetails(getDb(), parsed.data);
			return saved();
		} catch (err) {
			console.error('waitlist details update failed', err);
			return retry("Couldn't save those just now. No harm done; your place is kept. Try again?");
		}
	}
};
