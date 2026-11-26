// Client inbox links (/inbox/[token]): DB access for the public page and the dashboard.
// RULE (CLAUDE.md #2): the public side resolves a token to exactly ONE client, and every lead query is
// scoped to that client's forms with spam and locked leads filtered out in SQL. Columns are listed
// explicitly so nothing that isn't shown (ip hash, user agent, alert details) can leave the server.
import { INBOX_COOKIE_SECRET } from '$app/env/private';
import { PLANS } from '@doorman/shared';
import { schema, type Db } from '@doorman/db';
import { error, type Cookies } from '@sveltejs/kit';
import { and, count, desc, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { leadFields, leadPreview } from '../leads-preview.ts';
import { PAGE_SIZE } from '../leads.ts';
import { verifyUnlock } from './crypto.ts';
import { linkStatus } from './status.ts';

const { inboxLinks, clients, users, forms, submissions } = schema;
export const UNLOCK_COOKIE = 'inbox_unlock';
const TOKEN = /^[A-Za-z0-9_-]{32}$/;
const uuid = z.uuid();

export function cookieSecret() {
	if (!INBOX_COOKIE_SECRET) throw new Error('INBOX_COOKIE_SECRET is not set');
	return INBOX_COOKIE_SECRET;
}

/** The same 404 for unknown, revoked, expired and plan-disabled links, so none is distinguishable. */
export function unavailable(): never {
	error(404, "This link isn't available");
}

/** Token → link + its client + the owner's plan and brand. Throws the neutral 404 unless usable. */
export async function resolveInbox(db: Db, token: string, cookies: Cookies) {
	if (!TOKEN.test(token)) unavailable();
	const [row] = await db
		.select({
			linkId: inboxLinks.id,
			passwordHash: inboxLinks.passwordHash,
			expiresAt: inboxLinks.expiresAt,
			revokedAt: inboxLinks.revokedAt,
			clientId: clients.id,
			clientName: clients.name,
			plan: users.plan,
			ownerName: users.name,
			brandName: users.brandName,
			brandLogoUrl: users.brandLogoUrl
		})
		.from(inboxLinks)
		.innerJoin(clients, eq(inboxLinks.clientId, clients.id))
		.innerJoin(users, eq(clients.userId, users.id))
		.where(eq(inboxLinks.token, token));
	// A downgrade to a plan without inbox links switches the link off too.
	if (!row || linkStatus(row) !== 'active' || !PLANS[row.plan].inboxLinks) unavailable();

	const unlocked =
		!row.passwordHash ||
		(await verifyUnlock(cookieSecret(), cookies.get(UNLOCK_COOKIE), row.linkId));
	return {
		row,
		unlocked,
		// Safe to send to the browser: the freelancer's public brand only.
		brand: {
			name: row.brandName || row.ownerName.trim() || null,
			logoUrl: row.brandLogoUrl,
			badge: PLANS[row.plan].reportBadge
		}
	};
}

const visibleLeads = (clientId: string) =>
	and(eq(forms.clientId, clientId), eq(submissions.isSpam, false), eq(submissions.locked, false));

export async function listInboxLeads(db: Db, clientId: string, page: number) {
	const [rows, [total]] = await Promise.all([
		db
			.select({ id: submissions.id, data: submissions.data, createdAt: submissions.createdAt })
			.from(submissions)
			.innerJoin(forms, eq(submissions.formId, forms.id))
			.where(visibleLeads(clientId))
			.orderBy(desc(submissions.createdAt))
			.limit(PAGE_SIZE)
			.offset((page - 1) * PAGE_SIZE),
		db
			.select({ n: count() })
			.from(submissions)
			.innerJoin(forms, eq(submissions.formId, forms.id))
			.where(visibleLeads(clientId))
	]);
	return {
		// Only the preview leaves the server, not the raw data.
		items: rows.map(({ data, ...r }) => ({ ...r, preview: leadPreview(data) })),
		total: total?.n ?? 0
	};
}

export async function getInboxLead(db: Db, clientId: string, leadId: string) {
	if (!uuid.safeParse(leadId).success) return null;
	const [row] = await db
		.select({ data: submissions.data, createdAt: submissions.createdAt })
		.from(submissions)
		.innerJoin(forms, eq(submissions.formId, forms.id))
		.where(and(eq(submissions.id, leadId), visibleLeads(clientId)));
	return row ? { createdAt: row.createdAt, fields: leadFields(row.data) } : null;
}

export const markOpened = (db: Db, linkId: string) =>
	db.update(inboxLinks).set({ lastOpenedAt: new Date() }).where(eq(inboxLinks.id, linkId));

// ---- Dashboard side: callers must resolve the client through requireClient first. ----

/** The client's newest link (active or not), without its password hash. */
export async function latestLink(db: Db, clientId: string) {
	const [row] = await db
		.select({
			token: inboxLinks.token,
			hasPassword: sql<boolean>`${inboxLinks.passwordHash} is not null`,
			expiresAt: inboxLinks.expiresAt,
			revokedAt: inboxLinks.revokedAt,
			lastOpenedAt: inboxLinks.lastOpenedAt,
			createdAt: inboxLinks.createdAt
		})
		.from(inboxLinks)
		.where(eq(inboxLinks.clientId, clientId))
		.orderBy(desc(inboxLinks.createdAt))
		.limit(1);
	return row ?? null;
}

const revokeActive = (db: Db, clientId: string) =>
	db
		.update(inboxLinks)
		.set({ revokedAt: sql`now()` })
		.where(and(eq(inboxLinks.clientId, clientId), isNull(inboxLinks.revokedAt)));

/** One active link per client: revoke the old one(s) and insert the new one in one transaction. */
export async function replaceLink(
	db: Db,
	input: { clientId: string; token: string; passwordHash: string | null; expiresAt: Date | null }
) {
	await db.batch([revokeActive(db, input.clientId), db.insert(inboxLinks).values(input)]);
}

export const revokeLinks = (db: Db, clientId: string) => revokeActive(db, clientId);
