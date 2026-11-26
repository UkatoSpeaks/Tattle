// Proves the CSRF exemption works on the BUILT Worker (dev mode skips CSRF, so only a build can tell).
// Run via `pnpm test:build` (builds first). Needs no database or secrets.
//   - POST /f/<id> from another site must reach our handler (any status but the CSRF 403).
//   - Every other form endpoint must still reject cross-site posts with 403.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const port = 8700 + Math.floor(Math.random() * 90);
const base = `http://127.0.0.1:${port}`;
const CSRF_TEXT = 'Cross-site';

const server = spawn(
	'node_modules/.bin/wrangler',
	[
		'dev',
		'-c',
		'.svelte-kit/cloudflare/worker/wrangler.json',
		'--port',
		String(port),
		'--ip',
		'127.0.0.1'
	],
	{ cwd, detached: true, stdio: 'ignore' }
);
const stop = () => {
	try {
		process.kill(-server.pid, 'SIGTERM');
	} catch {}
};

const crossSite = (path) =>
	fetch(base + path, {
		method: 'POST',
		headers: {
			origin: 'https://some-client-site.example',
			'content-type': 'application/x-www-form-urlencoded'
		},
		body: 'name=Test&email=a%40b.co',
		redirect: 'manual'
	}).then(async (r) => ({ status: r.status, text: await r.text() }));

let failures = 0;
const check = (ok, label, detail) => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  (${detail})`);
	if (!ok) failures++;
};

try {
	for (let i = 0; ; i++) {
		if (i > 120) throw new Error('wrangler dev did not start within 60 s');
		try {
			await fetch(base + '/');
			break;
		} catch {
			await new Promise((r) => setTimeout(r, 500));
		}
	}
	const f = await crossSite('/f/AAAAAAAAAAAA');
	check(
		!(f.status === 403 && f.text.includes(CSRF_TEXT)),
		'POST /f/* from another site passes the CSRF check',
		`${f.status} ${f.text.slice(0, 60)}`
	);
	for (const path of ['/login?/magic', '/?/join', '/logout']) {
		const r = await crossSite(path);
		check(
			r.status === 403 && r.text.includes(CSRF_TEXT),
			`POST ${path} from another site is still blocked`,
			`${r.status}`
		);
	}
	const spoof = await fetch(base + '/login?/magic', {
		method: 'POST',
		headers: {
			origin: 'https://evil.example',
			'content-type': 'application/x-www-form-urlencoded',
			'x-doorman-origin': base,
			'x-doorman-intake': '1'
		},
		body: 'email=a%40b.co'
	});
	check(spoof.status === 403, 'forged private headers cannot bypass CSRF', String(spoof.status));
} catch (err) {
	console.error(err);
	failures++;
} finally {
	stop();
}
console.log(failures ? `\n${failures} FAILURE(S)` : '\nCSRF checks passed');
process.exit(failures ? 1 : 0);
