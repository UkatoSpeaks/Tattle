// Spam verdict for a public form submission. Every check is a small pure function in this folder.
//   ok   → save normally (counts toward usage, notifies)
//   spam → save with is_spam + reason (no usage, no notification)
//   drop → flood beyond the hard cap: not saved at all
// The sender gets the same success response in every case, so bots learn nothing.
import type { Fields } from '../intake/parse-body.ts';
import { checkContent } from './content.ts';
import { isGotchaFilled } from './honeypot.ts';
import { countHit } from './rate-limit.ts';
import { isTooFast } from './timing.ts';

// Generous on purpose: Indian mobile carriers put many people behind one IP (CGNAT).
export const SOFT_LIMIT = 10; // per IP + form per 10 min: beyond this, saved as spam
export const HARD_LIMIT = 60; // beyond this, not saved

export type Verdict = { kind: 'ok' } | { kind: 'spam'; reason: string } | { kind: 'drop' };

export function assessSubmission(input: {
	data: Fields;
	gotcha: string;
	elapsed: string | undefined;
	rateKey: string;
	turnstilePassed: boolean | null; // null = Turnstile not enabled for this form
	now?: number;
}): Verdict {
	const hitsInWindow = countHit(input.rateKey, 10 * 60_000, input.now);
	if (hitsInWindow > HARD_LIMIT) return { kind: 'drop' };
	if (isGotchaFilled(input.gotcha)) return { kind: 'spam', reason: 'honeypot field filled' };
	if (isTooFast(input.elapsed)) return { kind: 'spam', reason: 'sent too fast after page load' };
	if (input.turnstilePassed === false) return { kind: 'spam', reason: 'failed Turnstile check' };
	if (hitsInWindow > SOFT_LIMIT)
		return { kind: 'spam', reason: 'too many submissions from one visitor' };
	const content = checkContent(input.data);
	return content ? { kind: 'spam', reason: content } : { kind: 'ok' };
}
