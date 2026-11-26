// Honeypot: a visually hidden field humans never fill. Bots that fill every input get caught.
import { HONEYPOT_FIELD } from '../../waitlist.ts';

/** Waitlist form (landing page). */
export function isHoneypotFilled(form: FormData): boolean {
	return String(form.get(HONEYPOT_FIELD) ?? '').trim() !== '';
}

/** Public form submissions: the `_gotcha` field from the snippets. */
export const isGotchaFilled = (value: string) => value.trim() !== '';
