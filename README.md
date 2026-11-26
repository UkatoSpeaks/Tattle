# Doorman

Greets every lead, guards every site. Form backend, site monitoring and monthly client reports for Indian freelance web developers.

## Requirements

- Node 22+
- pnpm 10+
- A [Neon](https://neon.tech) Postgres database (the free tier is fine)

## Setup

```sh
pnpm install
cp .env.example .env        # one env file for the whole monorepo
```

### Neon

1. Create a project at https://console.neon.tech.
2. Copy the **pooled** connection string into `DATABASE_URL` in `.env`.
3. Generate and apply migrations:

```sh
pnpm db:generate
pnpm db:migrate
```

The other keys in `.env.example` (auth, email, Turnstile, VAPID, Razorpay, Upstash) can stay empty until their features are built.

## Run locally

```sh
pnpm dev            # web app → http://localhost:5173
pnpm dev:worker     # cron worker → http://localhost:8787
```

The web dev server runs inside the real Workers runtime (workerd) through the Cloudflare Vite plugin, so what works locally works on Cloudflare. It reads `DATABASE_URL` and `PUBLIC_BASE_URL` from the root `.env`.

To trigger a cron job by hand while the worker is running:

```sh
curl "http://localhost:8787/__scheduled?cron=*/5+*+*+*+*"   # uptime check
```

The worker reads secrets from `apps/worker/.dev.vars` (gitignored), using the same `KEY=value` format as `.env`.

## Quality

```sh
pnpm check                          # type-check every workspace
pnpm lint                           # check + prettier --check
pnpm format                         # prettier --write
pnpm --filter @doorman/web test     # node --test unit tests
```

## Deploy to Cloudflare

The web app deploys as a Cloudflare Worker named `doorman-web`. The adapter generates the deploy config at build time, and `wrangler deploy` finds it automatically.

**One-time setup** (run from `apps/web`):

```sh
cd apps/web
pnpm wrangler login                          # opens the browser
pnpm wrangler secret put DATABASE_URL        # paste the production Neon pooled URL
pnpm wrangler secret put BETTER_AUTH_SECRET  # long random string
pnpm wrangler secret put RESEND_API_KEY
pnpm wrangler secret put IP_HASH_SALT        # long random string; never change it once live
```

`PUBLIC_BASE_URL` is not a secret. It lives in `apps/web/wrangler.toml` under `[vars]`. Change it there when your domain is ready.

**Migrate the production database** (from the repo root, with the production `DATABASE_URL` in `.env`, or inline):

```sh
DATABASE_URL="postgresql://…prod…" pnpm db:migrate
```

**Deploy:**

```sh
cd apps/web
pnpm run deploy       # pnpm build (vite build + Worker wrap) && wrangler deploy
```

The site goes live at `https://doorman-web.<your-subdomain>.workers.dev`. To use your own domain, add it under _Workers & Pages → doorman-web → Settings → Domains & Routes_ in the Cloudflare dashboard, then update `PUBLIC_BASE_URL` and redeploy.

The cron worker isn't needed for the waitlist launch. When it is: `pnpm --filter @doorman/worker deploy`, plus `wrangler secret put` for its secrets from `apps/worker`.

See `CLAUDE.md` for architecture and the security rules.
