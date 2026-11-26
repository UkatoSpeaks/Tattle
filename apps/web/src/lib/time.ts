// "How long ago" for activity columns. Pure; computed on the server (pages render fresh on each visit).
const dayFormat = new Intl.DateTimeFormat('en-IN', {
	timeZone: 'Asia/Kolkata',
	day: 'numeric',
	month: 'short'
});

export function timeAgo(date: Date, now = new Date()): string {
	const s = Math.max(0, Math.round((now.getTime() - date.getTime()) / 1000));
	if (s < 60) return 'just now';
	const m = Math.round(s / 60);
	if (m < 60) return `${m} min ago`;
	const h = Math.round(m / 60);
	if (h < 24) return `${h} ${h === 1 ? 'hour' : 'hours'} ago`;
	const d = Math.round(h / 24);
	if (d === 1) return 'yesterday';
	if (d < 7) return `${d} days ago`;
	return dayFormat.format(date);
}
