// Login: email magic link (always) + Google (when configured). Works without JS.
import { fail, redirect } from '@sveltejs/kit';
import { getAuth, googleEnabled } from '#lib/server/auth.ts';
import { fieldErrors, loginEmailSchema, safeNext } from '#lib/server/schemas.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	const next = safeNext(url.searchParams.get('next'));
	if (locals.user) redirect(303, next);
	return { next, googleEnabled, linkError: url.searchParams.has('error') };
};

export const actions: Actions = {
	magic: async ({ request, url }) => {
		const form = await request.formData();
		const next = safeNext(String(form.get('next') ?? ''));
		const email = String(form.get('email') ?? '');
		const parsed = loginEmailSchema.safeParse({ email });
		if (!parsed.success) return fail(400, { email, error: fieldErrors(parsed.error).email });

		try {
			await getAuth().api.signInMagicLink({
				body: {
					email: parsed.data.email,
					callbackURL: next,
					newUserCallbackURL: next,
					errorCallbackURL: `/login?error=link&next=${encodeURIComponent(next)}`
				},
				headers: request.headers
			});
		} catch (err) {
			console.error('magic link failed', err);
			return fail(500, {
				email,
				error: "We couldn't send the link just now. Please try again in a minute."
			});
		}
		return { sent: true, email: parsed.data.email, next };
	},

	google: async ({ request }) => {
		if (!googleEnabled) return fail(404, { error: 'Google sign-in is not available yet.' });
		const form = await request.formData();
		const next = safeNext(String(form.get('next') ?? ''));
		const result = await getAuth().api.signInSocial({
			body: { provider: 'google', callbackURL: next, errorCallbackURL: '/login?error=google' },
			headers: request.headers
		});
		if (!result.url) return fail(500, { error: "We couldn't reach Google. Please try again." });
		redirect(303, result.url);
	}
};
