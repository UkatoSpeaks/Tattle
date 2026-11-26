// SvelteKit 3: all Svelte/Kit config lives in the sveltekit() plugin (svelte.config.js is gone).
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			adapter: adapter(),
			compilerOptions: { runes: true }
			// TODO: /f/[publicId] receives cross-origin form POSTs from client sites, which SvelteKit's
			// default CSRF origin check rejects (403). Exempt only that route when the submit endpoint
			// is built — do NOT disable CSRF globally.
		})
	],
	// Load the shared root .env (one env file for the whole monorepo).
	envDir: '../..'
});
