// Cloudflare Turnstile server-side verification. Any failure (missing token, bad token, network) → false:
// the lead is still saved, in the Spam tab, so failing closed loses nothing.
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile({
	token,
	secret,
	ip,
	fetchImpl = fetch
}: {
	token: string;
	secret: string | undefined;
	ip?: string;
	fetchImpl?: typeof fetch;
}): Promise<boolean> {
	if (!token || !secret) return false;
	const body = new URLSearchParams({ secret, response: token });
	if (ip) body.set('remoteip', ip);
	try {
		const res = await fetchImpl(VERIFY_URL, { method: 'POST', body });
		if (!res.ok) return false;
		const json = (await res.json()) as { success?: boolean };
		return json.success === true;
	} catch {
		return false;
	}
}
