// Parses a public form submission body with hard limits. Pure (no SvelteKit/DB) so node --test runs it.
export const LIMITS = {
	maxBytes: 64 * 1024,
	maxFields: 50,
	maxValueChars: 5000,
	maxKeyChars: 100
} as const;

export class IntakeError extends Error {
	readonly status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

export type Fields = Record<string, string | string[]>;

/** Reads at most `max` bytes, even when Content-Length is missing or lies. */
export async function readLimited(
	request: Request,
	max = LIMITS.maxBytes
): Promise<Uint8Array<ArrayBuffer>> {
	const declared = Number(request.headers.get('content-length'));
	if (Number.isFinite(declared) && declared > max) throw tooLarge();
	if (!request.body) return new Uint8Array(0);
	const reader = request.body.getReader();
	const chunks: Uint8Array[] = [];
	let size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.byteLength;
		if (size > max) {
			await reader.cancel();
			throw tooLarge();
		}
		chunks.push(value);
	}
	const out = new Uint8Array(size);
	let offset = 0;
	for (const c of chunks) {
		out.set(c, offset);
		offset += c.byteLength;
	}
	return out;
}

const tooLarge = () => new IntakeError(413, 'This submission is too large (limit 64 KB).');

type Primitive = string | number | boolean | null;
const isPrimitive = (v: unknown): v is Primitive =>
	v === null || ['string', 'number', 'boolean'].includes(typeof v);

export async function parseBody(request: Request): Promise<Fields> {
	const rawType = request.headers.get('content-type') ?? '';
	const type = rawType.toLowerCase(); // for matching only: multipart boundaries are case-sensitive
	const bytes = await readLimited(request);
	const entries: [string, string][] = [];

	if (type.startsWith('application/x-www-form-urlencoded')) {
		for (const [k, v] of new URLSearchParams(new TextDecoder().decode(bytes))) entries.push([k, v]);
	} else if (type.startsWith('multipart/form-data')) {
		let form: FormData;
		try {
			form = await new Response(bytes, { headers: { 'content-type': rawType } }).formData();
		} catch {
			throw new IntakeError(400, 'The form data could not be read.');
		}
		for (const [k, v] of form) {
			if (typeof v === 'string') entries.push([k, v]);
			// An empty file input still sends an empty part; anything with content is an upload.
			else if (v.size > 0 || v.name)
				throw new IntakeError(400, "File uploads aren't supported yet.");
		}
	} else if (type.startsWith('application/json')) {
		let json: unknown;
		try {
			json = JSON.parse(new TextDecoder().decode(bytes));
		} catch {
			throw new IntakeError(400, 'The JSON body is not valid.');
		}
		if (!json || typeof json !== 'object' || Array.isArray(json)) {
			throw new IntakeError(400, 'Send a JSON object of field names to values.');
		}
		for (const [k, v] of Object.entries(json)) {
			const values = Array.isArray(v) ? v : [v];
			if (!values.every(isPrimitive))
				throw new IntakeError(
					400,
					`Field "${k.slice(0, 40)}" must be text, a number or a list of those.`
				);
			for (const item of values) entries.push([k, item === null ? '' : String(item)]);
		}
	} else {
		throw new IntakeError(415, 'Send the form as a normal form post or as JSON.');
	}

	const fields = new Map<string, string[]>();
	for (const [key, value] of entries) {
		if (key.length > LIMITS.maxKeyChars) throw new IntakeError(400, 'A field name is too long.');
		if (value.length > LIMITS.maxValueChars) {
			throw new IntakeError(
				400,
				`Field "${key.slice(0, 40)}" is too long (limit ${LIMITS.maxValueChars} characters).`
			);
		}
		const list = fields.get(key) ?? [];
		if (!fields.has(key) && fields.size >= LIMITS.maxFields) {
			throw new IntakeError(400, `Too many fields (limit ${LIMITS.maxFields}).`);
		}
		list.push(value);
		fields.set(key, list);
	}
	return Object.fromEntries([...fields].map(([k, v]) => [k, v.length === 1 ? v[0]! : v]));
}

export const RESERVED = ['_gotcha', '_t', '_redirect', 'cf-turnstile-response'] as const;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Pulls Doorman's control fields out; `data` is what gets stored. `_redirect` is dropped on purpose. */
export function splitReserved(fields: Fields) {
	const data: Fields = {};
	for (const [k, v] of Object.entries(fields))
		if (!(RESERVED as readonly string[]).includes(k)) data[k] = v;
	return {
		data,
		gotcha: first(fields._gotcha) ?? '',
		elapsed: first(fields._t),
		turnstileToken: first(fields['cf-turnstile-response']) ?? ''
	};
}
