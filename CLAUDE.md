# Doorman

**Greets every lead, guards every site.** A SaaS for Indian freelance web developers and small agencies.

- **Form backend:** freelancers point a client site's contact form at `/f/[publicId]`. We filter spam, save the submission, and alert by email and web push.
- **Client lead inbox:** each client gets a private, read-only link (`/inbox/[token]`), with an optional password and expiry.
- **Site guard:** uptime checks plus SSL-expiry and domain-expiry alerts for every client site.
- **Monthly client report:** uptime %, leads received and upcoming renewals, as a shareable link (`/r/[token]`) or PDF. The freelancer sends it to justify a monthly maintenance fee.
- **Billing:** INR through Razorpay Subscriptions (UPI Autopay). Plans are Free, Freelancer (₹299) and Agency (₹799), defined in `packages/shared/src/plans.ts`.
- **No AI anywhere** in the product.

## Monorepo layout (pnpm workspaces, TypeScript strict)

| Path              | Owns                                                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/web`        | SvelteKit 3 (Svelte 5 runes) on Cloudflare Workers + Tailwind v4. It holds the marketing site, auth, the `/app` dashboard, the public endpoints (`/f`, `/inbox`, `/r`, `/thanks`), the Razorpay webhook and push subscribe.          |
| `apps/worker`     | A Cloudflare Worker with only a `scheduled()` handler: uptime (every 5 min), SSL + domain (daily), monthly report (1st of month), weekly digest (Mon). Crons are in `wrangler.toml` and must match the `JOBS` map in `src/index.ts`. |
| `packages/db`     | Drizzle ORM schema (one file per domain in `src/schema/`), `createDb(url)` using the Neon HTTP driver, and migrations. Shared by web and worker.                                                                                     |
| `packages/shared` | Plan limits, shared types and constants. No runtime dependencies.                                                                                                                                                                    |

Workspace packages export TypeScript source directly (no build step).

## SvelteKit 3 notes (differs from most examples online)

- There is no `svelte.config.js`. Kit options go in `sveltekit({...})` in `apps/web/vite.config.ts`.
- `$lib` became `#lib` (Node subpath imports in `apps/web/package.json`). TS/JS imports need the extension, e.g. `#lib/config.ts`.
- Env vars are declared in `apps/web/src/env.ts` with `defineEnvVars` and imported from `$app/env/private` or `$app/env/public`. `$env/*` is gone.
- `Handle` and the other hook types come from `@sveltejs/kit/hooks`.
- Anything under `src/lib/server/` or named `*.server.ts` is server-only.
- **Env in dev:** the Cloudflare plugin only reads env files next to `wrangler.toml` (`apps/web`) plus `process.env`. `apps/web/vite.config.ts` therefore loads the repo-root `.env` into `process.env` during `vite dev` only, and shell variables win. Restart the dev server after editing `.env`.
- `pnpm dev` runs inside workerd (via `@cloudflare/vite-plugin`), not Node. The adapter generates the deploy wrangler config, so `apps/web/wrangler.toml` holds only the name, compat settings and `[vars]`. Don't add `main` or `[assets]`.

## Where things live (web)

- **Site URL:** the `PUBLIC_BASE_URL` env var (root `.env` for dev, `[vars]` in `apps/web/wrangler.toml` for prod). Import it from `$app/env/public`. Never hardcode the domain.
- **Contact email:** `CONTACT_EMAIL` in `apps/web/src/lib/config.ts`.
- **Landing page:** sections in `src/lib/components/marketing/`, composed in `src/routes/(marketing)/+page.svelte`.
- **Waitlist:** two named actions in `(marketing)/+page.server.ts`:
  - `join`: email only.
  - `details`: optional name and research answers. It can be saved once, only by the person who just signed up, keyed by the new row's id.

  The Zod schemas are in `src/lib/server/waitlist-schema.ts` and persistence in `src/lib/server/waitlist.ts`. Answer options live in `packages/shared` (`SITES_MANAGED`, `CHARGES_MAINTENANCE`) and feed the DB enums, the validation and the UI.

- **Offer wording:** "50% off for life" always carries "(terms to be confirmed)". The success state may say the person qualifies, but must never promise anything beyond that.
- **Illustrative data:** mocks (phone, lead journey, example report) use made-up businesses and must stay visibly labelled as examples. Never present them as customers.
- **Tests:** `src/**/*.test.ts`, run with `node --test` (`pnpm --filter @doorman/web test`). Keep tested modules free of SvelteKit/DB imports, and use `.ts` extensions in their relative imports.

## Naming conventions

- The thing a freelancer manages is a **client**: one business, which may have several sites and forms. Say "client" in code, routes and the DB. Never say "workspace".
- Files are kebab-case. Svelte components are `PascalCase.svelte`. DB tables are snake_case plural (`push_subscriptions`).

## Security rules (non-negotiable)

1. **Every dashboard query must verify ownership.** Any `/app` load, action or API that touches a client, form, submission, monitor or report must scope by the signed-in user. Use the helpers in `apps/web/src/lib/server/ownership.ts`, or join through `clients.user_id`. If a resource isn't owned by the user, return 404, not 403.
2. **Public endpoints must never expose data across clients.** `/f/[publicId]`, `/inbox/[token]` and `/r/[token]` each resolve to exactly one form, client or report. Every query must be scoped to that single resource. Never accept ids from the query string or body that widen the scope.
3. **The `/app` gate lives in `hooks.server.ts`,** not only in the layout. SvelteKit runs form actions without running layout loads, so a layout-only guard would leave actions open. Every page load and action also calls `requireUser(locals)`.
4. **Random ids and tokens** come only from `apps/web/src/lib/server/ids.ts` (crypto randomness, unbiased): `newPublicId()` (12 chars) and `newToken()` (32 chars). Never use `Math.random`.
5. **Validate every input with Zod** (`apps/web/src/lib/server/schemas.ts`). Post-login `?next=` goes through `safeNext()`, which only allows `/app…` paths.
6. **Magic links are printed to the console only when `dev` (from `$app/env`) is true.** Never key that off a missing env var.
7. Verify the Razorpay webhook signature over the raw body before trusting the payload.
8. **Only `POST /f/*` is exempt from SvelteKit's CSRF origin check.** Kit 3 has no per-route switch, and its check runs before hooks.
   - **How:** `apps/web/src/lib/server/intake/prepare-request.js` wraps the Worker `fetch`. For `POST /f/*` it moves the browser's `Origin` into the private `x-doorman-origin` header, and it strips that header from every other request.
   - **Applied to builds only:** `scripts/wrap-worker.mjs`, which `pnpm build` runs. The adapter copies the Worker entry in after Vite, so it can't be done as a Vite plugin. Dev needs nothing: **SvelteKit skips CSRF in dev mode.**
   - **Failure mode:** the script fails the build if the adapter's entry file changes shape. Always build with `pnpm build`, never bare `vite build`; without the wrap, `/f` simply stays CSRF-blocked.
   - **Test:** `pnpm --filter @doorman/web test:build` builds, runs the built Worker, and checks that `/f` accepts a cross-site post while `/login`, the waitlist and `/logout` still reject one. Run it after any SvelteKit or adapter upgrade.

## Commands

- `pnpm dev` runs the web app. `pnpm dev:worker` runs the worker (`curl "localhost:8787/__scheduled?cron=*/5+*+*+*+*"` to fire a cron).
- `pnpm check` type-checks every workspace. `pnpm lint` runs check plus Prettier. `pnpm format` writes formatting fixes.
- `pnpm db:generate`, `pnpm db:migrate` and `pnpm db:studio` run Drizzle Kit, reading `DATABASE_URL` from the root `.env`.

Deferred until their features are built: Upstash. The waitlist rate limit is in-memory per isolate until Upstash lands.

## Auth (Better Auth)

- **Config:** `apps/web/src/lib/server/auth.ts`. Created lazily by `getAuth()`, so the marketing site needs no auth env vars.
  - Login methods: Google (only when `GOOGLE_CLIENT_ID`/`SECRET` are set) and email magic link (sent through Resend, stored hashed, 15-minute expiry).
- **Tables:** `users`, `sessions`, `accounts` and `verifications` in `packages/db/src/schema/users.ts`, wired with the adapter's `usePlural: true`. Keep the JS keys exactly as Better Auth names its fields.
  - Doorman's own user fields are `plan`, `brandName` and `brandLogoUrl`. They're `input: false`, so Better Auth's endpoints can't set them.
- **Transactions:** the Drizzle adapter only opens DB transactions on MySQL. On Postgres with `transaction: false` (the default), it runs plain queries, so the Neon **HTTP** driver works for auth on Workers.
  - If a Better Auth upgrade starts needing transactions, give auth its own Neon WebSocket `Pool` (`drizzle-orm/neon-serverless`), created per request. Keep everything else on HTTP.
- **Session lookup:** runs only for `/app`, `/login`, `/logout` and `/api/auth`. Marketing pages never query the DB for a session.
- **Base URL:** in dev, Better Auth follows whatever local port Vite picked (dynamic `allowedHosts: localhost:*`), so `BETTER_AUTH_URL` in `.env` is ignored there. In production it uses the fixed `BETTER_AUTH_URL`.
- **Landing nav:** shows "Log in" or "Dashboard" from the session cookie's _presence_ only (`(marketing)/+layout.server.ts`), with no DB lookup. `/app` still does the real check.
- **Logout:** POST-only (`/logout`).

## Plans

- `packages/shared/src/plans.ts` is the single source of truth for limits and flags (`clients`, `submissionsPerMonth`, `inboxLinks`, `reports`, `reportBadge`, `team`). The landing page and the dashboard both read it.
- Read a user's plan fresh from the DB (`getUserPlan`), never from the session.

## Form endpoint (`/f/[publicId]`)

- **Pipeline:** parse → spam verdict → save → respond.
  - Parse: `intake/parse-body.ts`. Limits: 64 KB, 50 fields, 5,000 characters per field, no file uploads.
  - Spam verdict: `spam/index.ts` (pure checks).
  - Save: `intake/save.ts`.
- **Spam:** saved with `is_spam` + reason. It never notifies anyone and never counts toward usage. Senders always get the same success response.
  - The rate limit is generous on purpose, because Indian mobile carriers put many users behind one IP (CGNAT). Above 10 posts per IP per form in 10 minutes, posts are saved as spam; above 60, they're not saved. It's in-memory per isolate for now; TODO Upstash.
- **Real leads:** one SQL statement upserts `usage(user_id, IST month)` and inserts the lead, setting `locked` when it's over the plan limit (the Neon HTTP driver has no transactions). Leads are never dropped.
  - Locked leads' contents never leave the server: not in lists, previews, the detail page or the CSV.
  - "Not spam" counts the lead toward usage the same way.
- **Raw IPs are never stored:** `ip_hash` = SHA-256(`IP_HASH_SALT`:ip).
- **Notification hook:** `notifySubmission(id)` runs via `waitUntil` from `cloudflare:workers`, because Kit 3's adapter passes no `platform.ctx`. It's a logged no-op until notifications are built.
- **Production-build testing:**
  1. `pnpm build`
  2. `pnpm wrangler dev -c .svelte-kit/cloudflare/worker/wrangler.json --env-file /ABSOLUTE/path/.env --port 8799`

  `--env-file` paths resolve relative to that config's folder, so use an absolute path.

## Client inbox links (`/inbox/[token]`)

- **Code:** `apps/web/src/lib/server/inbox/`. `crypto.ts` (PBKDF2 hashes, HMAC unlock cookie) and `status.ts` are pure and unit-tested. `index.ts` holds the DB queries.
- **Dashboard:** the "Client inbox link" panel on the client page (`InboxLinkPanel.svelte`). One active link per client: creating one revokes the old one in a single `db.batch`. Paid plans only (`PLANS[plan].inboxLinks`), and the server checks it too.
- **Public page:** unknown, revoked, expired and plan-disabled links (owner downgraded) all get the same neutral 404. Lead queries filter `NOT is_spam AND NOT locked` in SQL and only for that link's client.
- **Password:** PBKDF2-SHA256 at exactly 100k iterations (the Workers maximum). Unlocking sets an `inbox_unlock` cookie on `Path=/inbox/<token>`, signed with `INBOX_COOKIE_SECRET`. It lasts until the link expires, or 30 days at most. Wrong tries are rate-limited per IP + link (in-memory; TODO Upstash).
- **Headers:** noindex, `no-referrer` and `private, no-store` are set in `hooks.server.ts` for every `/inbox` response, including the 404. Preloading is off in the inbox layout, because the list load records `last_opened_at` (page 1 only).

## Lead email alerts

- **Code:** `notifySubmission(id)` in `apps/web/src/lib/server/notify/submission.ts`. Pure pieces live in `notify/lead-email.ts` and are unit-tested.
- **When:** it runs via `waitUntil` after the visitor's response. It only sends for real, unlocked leads on forms with "Email" on.
- **Who gets it:** the client's `contact_email` if set (sender name = the freelancer's brand "X (via Doorman)", Reply-To = the visitor), otherwise the freelancer (subject names the client, with a link to the lead).
- **Flood brake:** at most 20 alerts per form per hour. Leads past that are still saved.
- **Retries:** up to 3 tries. The outcome is stored on the lead (`notified_at` + `notified_to`, or `notify_error`) and shown on the lead page.
- **No late alerts:** "Not spam" moves never send one.
- **Doorman is a website only:** no phone app, no push. Don't promise either in copy. `forms.notify_push` and `push_subscriptions` exist but are unused, and there's no UI for them.

### Snippet contract

- The snippets in `apps/web/src/lib/snippets.ts` post `name` / `email` / `message` plus a hidden `_gotcha` honeypot.
- Plain form POSTs expect a redirect: the form's `redirect_url`, or `/thanks`.
- `fetch` requests send `Accept: application/json` and expect JSON `{ ok: boolean }`.
