// Minimal types for the Workers runtime module (the adapter doesn't pass platform.ctx in Kit 3).
declare module 'cloudflare:workers' {
	export function waitUntil(promise: Promise<unknown>): void;
}
