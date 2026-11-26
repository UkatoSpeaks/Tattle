// PUBLIC form submit endpoint. Client sites POST here.
// RULE: scope everything to the form found by publicId; never expose data from other forms/clients.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// TODO: look up form, run spam pipeline, save submission, notify, redirect to /thanks or form's URL.
export const POST: RequestHandler = async () => {
	error(501, 'Not implemented');
};
