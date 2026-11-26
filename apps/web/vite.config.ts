// SvelteKit 3: all Svelte/Kit config lives in the sveltekit() plugin (svelte.config.js is gone).
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';

const ROOT = '../..';
const PREPARE_REQUEST = fileURLToPath(
	new URL('./src/lib/server/intake/prepare-request.js', import.meta.url)
);

/**
 * Exempts ONLY `POST /f/*` from SvelteKit's CSRF origin check. Kit 3 runs that check before any hook and
 * has no per-route switch, so we wrap the adapter's Worker `fetch`: `prepareRequest` moves the browser's
 * Origin into a private header for that one route and strips the private headers everywhere else.
 * This transform covers `vite dev`; builds copy the entry in after Vite, so scripts/wrap-worker.mjs applies
 * the same rewrite there. If the entry changes shape, both fail loudly instead of losing the exemption.
 */
function intakeWorkerWrapper(): Plugin {
	return {
		name: 'doorman:intake-worker-wrapper',
		enforce: 'pre',
		transform(code, id) {
			if (!id.replace(/\\/g, '/').endsWith('@sveltejs/adapter-cloudflare/files/worker.js')) return;
			const marker = 'export default {';
			if (code.split(marker).length !== 2) {
				throw new Error(
					'[doorman] adapter-cloudflare worker entry changed shape; update intakeWorkerWrapper in apps/web/vite.config.ts'
				);
			}
			return `import { prepareRequest as __doormanPrepareRequest } from ${JSON.stringify(PREPARE_REQUEST)};
${code.replace(marker, 'const __svelteKitWorker = {')}
export default {
	...__svelteKitWorker,
	fetch: (request, env, ctx) => __svelteKitWorker.fetch(__doormanPrepareRequest(request), env, ctx)
};`;
		}
	};
}

export default defineConfig(({ command, mode }) => {
	// One .env at the repo root for the whole monorepo. The dev server runs the app in workerd via the
	// Cloudflare plugin, which only reads env files next to wrangler.toml (apps/web) plus process.env,
	// so lift the root file into process.env. Dev only: builds never see it (prod uses wrangler
	// secrets/vars). Variables already set in the shell win.
	if (command === 'serve') {
		for (const [key, value] of Object.entries(loadEnv(mode, ROOT, ''))) process.env[key] ??= value;
	}

	return {
		plugins: [
			intakeWorkerWrapper(),
			tailwindcss(),
			sveltekit({
				adapter: adapter(),
				compilerOptions: { runes: true }
			})
		],
		envDir: ROOT
	};
});
