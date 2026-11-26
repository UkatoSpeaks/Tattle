// Shared control styles for the dashboard (same tokens as the landing page).
const base =
	'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';
export const btnPrimary = `${base} bg-bell text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)] hover:bg-amber-400`;
export const btnSecondary = `${base} border border-line bg-white text-ink hover:border-stone-400`;
export const btnDark = `${base} bg-ink text-paper hover:bg-stone-700`;
export const btnDanger = `${base} border border-red-200 bg-white text-red-800 hover:border-red-400 hover:bg-red-50`;
export const inputClass =
	'block w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-base text-ink transition-colors placeholder:text-stone-500 hover:border-stone-400 focus:border-ink focus-visible:ring-2 focus-visible:ring-ink/15 focus-visible:outline-none aria-[invalid=true]:border-red-700';
export const cardClass = 'rounded-2xl border border-line bg-white';
