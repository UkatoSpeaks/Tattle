// Sliding-window rate limit keyed by IP (or anything).
// shortcut: in-memory per Worker isolate, so limits aren't shared across isolates/regions —
// it slows bursts, nothing more. TODO: move to Upstash Redis (@upstash/ratelimit) before launch.
const hits = new Map<string, number[]>();

export function allowRequest(key: string, limit = 10, windowMs = 10 * 60_000, now = Date.now()) {
	const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
	const allowed = recent.length < limit;
	if (allowed) recent.push(now);
	if (hits.size > 10_000) hits.clear(); // bound memory in a long-lived isolate
	hits.set(key, recent);
	return allowed;
}
