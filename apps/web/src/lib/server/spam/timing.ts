// Timing: the optional snippet script sets `_t` to the milliseconds between page load and submit,
// measured in the visitor's browser (so their clock being wrong can't matter). Absent = not checked.
export const MIN_HUMAN_MS = 2000;

export function isTooFast(elapsed: string | undefined, minMs = MIN_HUMAN_MS): boolean {
	if (elapsed === undefined || elapsed.trim() === '') return false;
	const ms = Number(elapsed);
	if (!Number.isFinite(ms)) return true; // tampered
	return ms < minMs; // includes negative values (tampered)
}
