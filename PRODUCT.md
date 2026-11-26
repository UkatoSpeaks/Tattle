# Product

<!-- impeccable:product-schema 1 -->

## Platform

web (website only: no native or installable phone app, no push notifications)

## Users

**Primary: the solo Indian freelance web developer.** One person who builds websites for local businesses and typically looks after somewhere between a handful and a few dozen client sites. They are price-sensitive and pay in rupees, often by UPI. They frequently discover tools, and act on alerts, from a phone. Their job: deliver sites that keep working for clients, and turn one-off build fees into recurring monthly maintenance income. Every design decision optimises for this person first.

**Secondary: small agencies** (a few people managing many client sites). They need more sites, team access, and reports without Doorman branding. Agency needs must not complicate the solo freelancer's path.

**The freelancer's clients** (the end customers) are non-technical business owners: a dentist, a shop, a CA. They never sign up. They only see two things the freelancer shares with them: a private read-only lead inbox link, and a monthly report.

## Product Purpose

Doorman is the backend and the after-care layer for the sites a freelancer builds.

- **Form backend:** the freelancer pastes one endpoint into a client site's contact form. Doorman catches submissions, filters spam, saves them, and alerts by email.
- **Client lead inbox:** each client gets a private, read-only inbox link (optional password and expiry). No login is needed.
- **Site guard:** uptime checks plus SSL-expiry and domain-expiry alerts for every client site.
- **Monthly client report:** uptime %, leads received and upcoming renewals, as a shareable link or PDF. The freelancer sends it to justify a monthly maintenance fee.

Success means a freelancer is charging clients a monthly fee, the report justifies it, and no lead is missed.

Core pitch: "Turn every website you build into monthly income." Tagline: "Greets every lead, guards every site."

## Positioning

Doorman is not a generic form service or a generic uptime monitor. It joins both into one thing the freelancer can show a client every month: proof the site is alive, and the leads it brought in. That proof is what turns a one-time build into a paid maintenance relationship. It is built specifically for India: rupee pricing, UPI Autopay, and a price that pays for itself with one maintenance client.

## Operating Context

- Freelancers wire Doorman into sites built with plain HTML, React, Next.js, SvelteKit, WordPress or Webflow, by setting a form's `action` to their Doorman link.
- Alerts arrive by email. There is no phone app and no push notifications: Doorman is a website, built to work well in a phone's browser because freelancers often check it on their phones.
- The monthly report is sent to the client alongside the freelancer's invoice.
- The product is currently **pre-launch**: the public site is a landing page plus a waitlist. People are invited in batches, in signup order.

## Capabilities and Constraints

- **Terminology:** the thing a freelancer manages is a **client** (one business, possibly several sites/forms). Never "workspace".
- **Plans (pre-launch, may change):**
  - Free ₹0: 1 client site, 100 leads/month.
  - Freelancer ₹299/month: 10 client sites.
  - Agency ₹799/month: unlimited sites, no Doorman badge, team access (team not built yet).
  - Yearly billing is 10× monthly ("2 months free").
  - Lead limits: Free 100, Freelancer 2,000, Agency 10,000 per month. Inbox links and reports are Freelancer and Agency only (see `packages/shared/src/plans.ts`).
- **Launch offer:** the first 50 waitlist signups get 50% off for life. Exact terms are to be confirmed in writing before anyone pays.
- **Billing:** INR via Razorpay Subscriptions (UPI Autopay). No payments are taken yet.
- **No AI anywhere** in the product.
- **Privacy:** waitlist collection must carry a plain, visible notice under India's DPDP rules. Make no compliance-certification claims.
- **Security:** public pages (`/f`, `/inbox`, `/r`) must never expose data across clients. Every dashboard query verifies ownership (see CLAUDE.md).

## Brand Commitments

- **Name:** Doorman. **Tagline:** "Greets every lead, guards every site."
- **Language:** English only, using Indian English conventions and Indian rupee formatting (₹1,44,000).
- **Client-facing pages (`/inbox`, `/r`): the freelancer's brand comes first.** These should feel like they come from the freelancer. Doorman stays in the background as a small badge, which the Agency plan removes.
- **Placeholders until the real ones exist:** domain `https://doorman.example`, contact `hello@doorman.example`.

## Evidence on Hand

- No customers, testimonials, logos, case studies, press or usage numbers exist in the repo. Future work must not invent any, nor imply any (no "trusted by", no user counts).
- Product mocks (for example the "Sharma Dental: Priya wants a quote" notification) are illustrative examples, not real customers.
- Assets: `apps/web/static/og.png` (1200×630 share image), `apps/web/static/favicon.svg`.

## Product Principles

1. **Phone-first for the freelancer.** If it doesn't work well one-handed on a phone, it doesn't work.
2. **Make the freelancer look good to their client.** Anything a client sees should strengthen the freelancer's relationship and justify their fee.
3. **Honest money talk.** Show rupee amounts plainly, never inflate earnings or invent proof, and keep promises (offers, limits, launch timing) exactly as stated.
4. **Zero-maintenance setup.** One link, no server, nothing for the freelancer to babysit.
5. **Built for India, not localised later.** Rupees, UPI, Indian number formatting and Indian client businesses are the default, not an afterthought.

## Accessibility & Inclusion

Most users first open the site on a phone (confirmed). It is likely, but not yet confirmed, that many use mid-range Android devices on mobile data, so keep pages light and usable on small screens. Meet WCAG 2.1 AA as the baseline: labelled inputs, visible focus, sufficient contrast, and support for reduced motion.
