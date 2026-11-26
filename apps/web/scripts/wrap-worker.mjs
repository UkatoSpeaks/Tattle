// Post-build: wrap the adapter's production Worker entry with prepareRequest (see
// src/lib/server/intake/prepare-request.js). The adapter copies this entry in after Vite runs, so the
// dev-time transform in vite.config.ts can't reach it. Idempotent; fails the build if the entry changed shape.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const workerDir = fileURLToPath(new URL('../.svelte-kit/cloudflare/worker/', import.meta.url));
const entry = `${workerDir}index.js`;
const helperSrc = fileURLToPath(
	new URL('../src/lib/server/intake/prepare-request.js', import.meta.url)
);
const TAG = '// doorman: wrapped by scripts/wrap-worker.mjs';

let code = readFileSync(entry, 'utf8');
copyFileSync(helperSrc, `${workerDir}doorman-prepare-request.js`);
if (code.includes(TAG)) {
	console.log('[wrap-worker] already wrapped');
	process.exit(0);
}
const marker = 'export default {';
if (code.split(marker).length !== 2) {
	console.error(
		'[wrap-worker] adapter-cloudflare worker entry changed shape; update scripts/wrap-worker.mjs'
	);
	process.exit(1);
}
code = `${TAG}
import { prepareRequest as __doormanPrepareRequest } from './doorman-prepare-request.js';
${code.replace(marker, 'const __svelteKitWorker = {')}
export default {
	...__svelteKitWorker,
	fetch: (request, env, ctx) => __svelteKitWorker.fetch(__doormanPrepareRequest(request), env, ctx)
};
`;
writeFileSync(entry, code);
console.log('[wrap-worker] wrapped', entry);
