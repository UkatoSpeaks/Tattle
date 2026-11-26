// Logout is POST-only (a GET link could be triggered by any page). GET just bounces to the app.
import { redirect } from '@sveltejs/kit';
import { getAuth } from '#lib/server/auth.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => redirect(303, '/app');

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (locals.session) await getAuth().api.signOut({ headers: request.headers });
		redirect(303, '/login');
	}
};
