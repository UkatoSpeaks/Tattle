// Small helpers for intake: IST month, IP hashing, CSV cells.
const monthFormat = new Intl.DateTimeFormat('en-CA', {
	timeZone: 'Asia/Kolkata',
	year: 'numeric',
	month: '2-digit'
});

/** 'YYYY-MM' in India time: usage resets at midnight IST on the 1st. */
export const istMonth = (date = new Date()) => monthFormat.format(date).slice(0, 7);

/** The instant the current IST month began (for "this month" counts). India has no DST. */
export const istMonthStart = (date = new Date()) => new Date(`${istMonth(date)}-01T00:00:00+05:30`);

const timeFormat = new Intl.DateTimeFormat('en-IN', {
	timeZone: 'Asia/Kolkata',
	day: 'numeric',
	month: 'short',
	year: 'numeric',
	hour: 'numeric',
	minute: '2-digit'
});
/** e.g. "27 Nov 2026, 3:45 pm IST" */
export const formatIst = (date: Date) => `${timeFormat.format(date)} IST`;

export async function hashIp(ip: string, salt: string): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${ip}`));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** RFC 4180 cell; cells a spreadsheet would run as a formula get a leading apostrophe. */
export function csvCell(value: unknown): string {
	let s = Array.isArray(value) ? value.join(', ') : value == null ? '' : String(value);
	if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
	return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export const csvRow = (cells: unknown[]) => cells.map(csvCell).join(',');
