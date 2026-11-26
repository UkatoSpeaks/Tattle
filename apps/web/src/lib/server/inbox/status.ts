// Inbox link status and lifetimes. Pure (unit-tested).
export type LinkStatus = 'active' | 'expired' | 'revoked';
const DAY = 86_400_000;
export const UNLOCK_MAX_MS = 30 * DAY;

export function linkStatus(
	link: { revokedAt: Date | null; expiresAt: Date | null },
	now = new Date()
): LinkStatus {
	if (link.revokedAt) return 'revoked';
	if (link.expiresAt && link.expiresAt <= now) return 'expired';
	return 'active';
}

/** "7" | "30" | "90" | "never" → the expiry date (null = never). */
export const expiryFrom = (choice: '7' | '30' | '90' | 'never', now = new Date()) =>
	choice === 'never' ? null : new Date(now.getTime() + Number(choice) * DAY);

/** An unlock lasts 30 days, or until the link expires if that's sooner. */
export const unlockExpiry = (expiresAt: Date | null, now = Date.now()) =>
	Math.min(now + UNLOCK_MAX_MS, expiresAt?.getTime() ?? Infinity);
