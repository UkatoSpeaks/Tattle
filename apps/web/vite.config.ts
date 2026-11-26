// SvelteKit 3: all Svelte/Kit config lives in the sveltekit() plugin (svelte.config.js is gone).
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

const ROOT = '../..';

// CSRF: only POST /f/* is exempt, via scripts/wrap-worker.mjs on the BUILT Worker (see CLAUDE.md).
// Nothing is needed in dev: SvelteKit skips its CSRF check in dev mode.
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
			tailwindcss(),
			sveltekit({
				adapter: adapter(),
				compilerOptions: { runes: true }
			})
		],
		envDir: ROOT
	};
});
