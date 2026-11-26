// Sliding-window rate limits keyed by IP (or anything).
// shortcut: in-memory per Worker isolate, so limits aren't shared across isolates/regions —
// it slows bursts, nothing more. TODO: move to Upstash Redis (@upstash/ratelimit) before launch.
const hits = new Map<string, number[]>();

function recent(key: string, windowMs: number, now: number) {
	const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
	if (hits.size > 10_000) hits.clear(); // bound memory in a long-lived isolate
	hits.set(key, list);
	return list;
}

/** Allows up to `limit` hits per window; blocked hits aren't counted. (Waitlist, login.) */
export function allowRequest(key: string, limit = 10, windowMs = 10 * 60_000, now = Date.now()) {
	const list = recent(key, windowMs, now);
	const allowed = list.length < limit;
	if (allowed) list.push(now);
	return allowed;
}

/** Records a hit and returns how many hits this key has in the window, including this one. */
export function countHit(key: string, windowMs = 10 * 60_000, now = Date.now()) {
	const list = recent(key, windowMs, now);
	list.push(now);
	return list.length;
}
