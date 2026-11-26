// Content heuristics. Returns a short reason when a submission looks like spam, else null.
// Tuned to avoid false positives on real Indian leads: names, phone numbers, Hindi text, short replies.
import type { Fields } from '../intake/parse-body.ts';

const URL_RE = /\b(?:https?:\/\/|www\.)\S+/gi; // for match/replace
const HAS_URL = /\b(?:https?:\/\/|www\.)\S+/i; // for test(): a global regex keeps lastIndex between calls
export const MAX_LINKS = 3;

// Specific phrases only; single common words would catch real enquiries.
export const SPAM_PHRASES = [
	'buy backlinks',
	'guest post',
	'seo service',
	'seo services',
	'rank your website',
	'first page of google',
	'increase your traffic',
	'web traffic',
	'viagra',
	'cialis',
	'casino',
	'crypto investment',
	'bitcoin investment',
	'forex signals',
	'payday loan',
	'loan offer',
	'earn money from home',
	'dating site',
	'porn'
];

const SKIP_KEYS = /mail|url|website|site|link|phone|mobile|tel/i;
const textValues = (data: Fields) =>
	Object.entries(data).flatMap(([k, v]) =>
		(Array.isArray(v) ? v : [v]).map((value) => ({ key: k, value }))
	);

/** A single token that reads like keyboard mash / generated noise (e.g. "xJ8kQz9LmP2w", "sdfghjklqw"). */
export function looksRandom(token: string): boolean {
	if (token.length < 10 || !/^[A-Za-z0-9]+$/.test(token)) return false;
	const letters = token.replace(/[^A-Za-z]/g, '');
	if (letters.length < 6) return false; // mostly digits: a phone or order number
	let caseSwitches = 0;
	for (let i = 1; i < token.length; i++) {
		if (/[a-z]/.test(token[i - 1]!) && /[A-Z]/.test(token[i]!)) caseSwitches++;
	}
	const vowels = (letters.match(/[aeiouy]/gi) ?? []).length;
	const hasDigits = /\d/.test(token);
	return caseSwitches >= 3 || (hasDigits && caseSwitches >= 2) || vowels / letters.length < 0.12;
}

export function checkContent(data: Fields): string | null {
	const items = textValues(data);
	const all = items.map((i) => i.value).join('\n');

	const links = all.match(URL_RE)?.length ?? 0;
	if (links > MAX_LINKS) return `too many links (${links})`;

	const longest = items.reduce((a, b) => (b.value.length > a.length ? b.value : a), '');
	if (HAS_URL.test(longest) && longest.replace(URL_RE, '').replace(/[\s.,;:!?-]/g, '').length < 3) {
		return 'message is only links';
	}

	const lower = all.toLowerCase();
	const phrase = SPAM_PHRASES.find((p) =>
		new RegExp(`\\b${p.replace(/ /g, '\\s+')}\\b`).test(lower)
	);
	if (phrase) return `spam phrase: "${phrase}"`;

	for (const { key, value } of items) {
		const v = value.trim();
		if (SKIP_KEYS.test(key) || /\s/.test(v)) continue;
		if (looksRandom(v)) return `random characters in "${key.slice(0, 40)}"`;
	}
	return null;
}
