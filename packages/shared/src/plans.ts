// Plan definitions and limits: the single source of truth for the app AND the landing page.
// Prices in INR (whole rupees, monthly). Yearly = 10× monthly (2 months free). Infinity = unlimited.
// "Client sites" in marketing copy = `clients` here.
import type { PlanId } from './types.ts';

export interface PlanLimits {
	name: string;
	priceInr: number;
	clients: number;
	submissionsPerMonth: number;
	inboxLinks: boolean;
	reports: boolean;
	/** Reports show a small "via Doorman" line. */
	reportBadge: boolean;
	/** Team access (not built yet). */
	team: boolean;
	/** Download a form's leads as CSV. */
	csvExport: boolean;
}

export const PLANS: Record<PlanId, PlanLimits> = {
	free: {
		name: 'Free',
		priceInr: 0,
		clients: 1,
		submissionsPerMonth: 100,
		inboxLinks: false,
		reports: false,
		reportBadge: true,
		team: false,
		csvExport: false
	},
	freelancer: {
		name: 'Freelancer',
		priceInr: 299,
		clients: 10,
		submissionsPerMonth: 2000,
		inboxLinks: true,
		reports: true,
		reportBadge: true,
		team: false,
		csvExport: true
	},
	agency: {
		name: 'Agency',
		priceInr: 799,
		clients: Infinity,
		submissionsPerMonth: 10000,
		inboxLinks: true,
		reports: true,
		reportBadge: false,
		team: true,
		csvExport: true
	}
};

export const yearlyPriceInr = (plan: PlanId) => PLANS[plan].priceInr * 10;
