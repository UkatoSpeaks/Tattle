// Waitlist validation. Kept free of DB/SvelteKit imports so it runs under plain `node --test`.
import { CHARGES_MAINTENANCE, SITES_MANAGED } from '@doorman/shared';
import { z } from 'zod';

const optionalText = (max: number) =>
	z
		.string()
		.trim()
		.max(max)
		.nullish()
		.transform((v) => v || null);

// Step 1 (hero / final CTA): email only.
export const joinSchema = z.object({
	email: z
		.string({ error: 'Please enter your email.' })
		.trim()
		.toLowerCase()
		.min(1, 'Please enter your email.')
		.max(254, 'That email is too long.')
		.pipe(z.email('That doesn’t look like an email address. Check for typos.')),
	source: optionalText(100)
});

// Step 2 (success state): optional answers, saved once against the new row's private id.
export const detailsSchema = z.object({
	id: z.uuid(),
	name: optionalText(80),
	sitesManaged: z
		.enum(SITES_MANAGED)
		.nullish()
		.transform((v) => v ?? null),
	chargesMaintenance: z
		.enum(CHARGES_MAINTENANCE)
		.nullish()
		.transform((v) => v ?? null)
});

export type JoinInput = z.infer<typeof joinSchema>;
export type DetailsInput = z.infer<typeof detailsSchema>;

const field = (form: FormData, key: string) => {
	const v = form.get(key);
	return v === '' ? null : v;
};

export const parseJoinForm = (form: FormData) =>
	joinSchema.safeParse({ email: form.get('email'), source: field(form, 'source') });

export const parseDetailsForm = (form: FormData) =>
	detailsSchema.safeParse({
		id: form.get('id'),
		name: field(form, 'name'),
		sitesManaged: field(form, 'sites_managed'),
		chargesMaintenance: field(form, 'charges_maintenance')
	});
