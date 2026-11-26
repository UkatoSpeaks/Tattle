// Client inbox crypto: PBKDF2 password hashes and HMAC-signed unlock cookies. WebCrypto only
// (Cloudflare Workers has no Node crypto/bcrypt). Pure, so `node --test` runs it.
const enc = new TextEncoder();
// Workers' PBKDF2 refuses more than 100,000 iterations.
const ITERATIONS = 100_000;

const b64 = (bytes: Uint8Array) =>
	btoa(String.fromCharCode(...bytes))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=+$/, '');

function unb64(text: string): Uint8Array<ArrayBuffer> | null {
	if (!/^[A-Za-z0-9_-]+$/.test(text)) return null;
	try {
		const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
		return Uint8Array.from(bin, (c) => c.charCodeAt(0));
	} catch {
		return null;
	}
}

/** Compares in time that depends only on the length, not on where the bytes differ. */
export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
	return diff === 0;
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
	const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
		'deriveBits'
	]);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
		key,
		256
	);
	return new Uint8Array(bits);
}

/** "pbkdf2$100000$<salt>$<hash>", base64url, with a random 16-byte salt per link. */
export async function hashPassword(password: string): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(await derive(password, salt, ITERATIONS))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [scheme, iter, saltText, hashText, extra] = stored.split('$');
	const iterations = Number(iter);
	const salt = unb64(saltText ?? '');
	const hash = unb64(hashText ?? '');
	if (scheme !== 'pbkdf2' || extra !== undefined || !salt || !hash || hash.length !== 32)
		return false;
	if (!Number.isInteger(iterations) || iterations < 1 || iterations > ITERATIONS) return false;
	return constantTimeEqual(await derive(password, salt, iterations), hash);
}

const hmacKey = (secret: string) =>
	crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
		'sign',
		'verify'
	]);
const payload = (linkId: string, exp: number) => enc.encode(`inbox:${linkId}.${exp}`);

/** Cookie value "<linkId>.<expMs>.<hmac>": proves this browser unlocked this link until expMs. */
export async function signUnlock(secret: string, linkId: string, exp: number): Promise<string> {
	const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), payload(linkId, exp));
	return `${linkId}.${exp}.${b64(new Uint8Array(sig))}`;
}

/** HMAC verify is constant-time inside WebCrypto. */
export async function verifyUnlock(
	secret: string,
	value: string | undefined,
	linkId: string,
	now = Date.now()
): Promise<boolean> {
	const [id, expText, sigText, extra] = (value ?? '').split('.');
	const exp = Number(expText);
	const sig = unb64(sigText ?? '');
	if (extra !== undefined || id !== linkId || !Number.isSafeInteger(exp) || exp <= now || !sig)
		return false;
	return crypto.subtle.verify('HMAC', await hmacKey(secret), sig, payload(linkId, exp));
}
