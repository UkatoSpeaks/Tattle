// Pure helpers for showing leads (unit-tested).
type Data = Record<string, unknown>;

const text = (v: unknown) => (Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v)).trim();
const pick = (data: Data, re: RegExp) =>
	Object.entries(data).find(([k, v]) => re.test(k) && text(v))?.[1];

/** One-line summary for the list: who + what. */
export function leadPreview(data: Data): { title: string; snippet: string } {
	const values = Object.values(data).map(text).filter(Boolean);
	const title = text(
		pick(data, /^(full_?)?name$|^first_?name$/i) ?? pick(data, /e-?mail/i) ?? values[0] ?? '(empty)'
	);
	const message = text(
		pick(data, /message|msg|comment|enquiry|inquiry|details|body|query/i) ??
			values.find((v) => v !== title) ??
			''
	);
	const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
	return { title: clip(title, 60), snippet: clip(message.replace(/\s+/g, ' '), 140) };
}

/** Field rows for the detail view, in submitted order. */
export const leadFields = (data: Data) =>
	Object.entries(data).map(([key, value]) => ({ key, value: text(value) }));
