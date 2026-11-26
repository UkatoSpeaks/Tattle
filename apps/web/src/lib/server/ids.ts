// Crypto-secure random identifiers for public form ids and access tokens.
// 64-symbol URL-safe alphabet: `byte & 63` maps every byte uniformly, so there is no modulo bias.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function randomId(length: number): string {
	const bytes = crypto.getRandomValues(new Uint8Array(length));
	let out = '';
	for (const byte of bytes) out += ALPHABET[byte & 63];
	return out;
}

/** 12 chars ≈ 72 bits: the form's public id in /f/{publicId}. */
export const newPublicId = () => randomId(12);
/** 32 chars ≈ 192 bits: inbox-link and report tokens. */
export const newToken = () => randomId(32);
