// Honeypot: a visually hidden field humans never fill. Bots that fill every input get caught.
import { HONEYPOT_FIELD } from '../../waitlist.ts';

export function isHoneypotFilled(form: FormData): boolean {
	return String(form.get(HONEYPOT_FIELD) ?? '').trim() !== '';
}
