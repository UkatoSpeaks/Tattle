// Waitlist types + option labels shared by the form component and the server actions.
import type { ChargesMaintenance, SitesManaged } from '@doorman/shared';

export const SITES_OPTIONS: { value: SitesManaged; label: string }[] = [
	{ value: '1-3', label: '1–3' },
	{ value: '4-10', label: '4–10' },
	{ value: '10+', label: '10+' }
];

export const CHARGES_OPTIONS: { value: ChargesMaintenance; label: string }[] = [
	{ value: 'yes', label: 'Yes' },
	{ value: 'no', label: 'Not yet' },
	{ value: 'want_to', label: 'Want to' }
];

// Honeypot input name. Avoids autofill hints (url, website, company) so browsers never fill it for real people.
export const HONEYPOT_FIELD = 'hp_extra_notes';

export type WaitlistResult =
	| {
			placement: string;
			ok: true;
			position: number;
			existing: boolean;
			/** Present only for a new signup: lets them answer the optional questions once. */
			id: string | null;
			detailsSaved?: boolean;
			/** Set when the optional answers couldn't be saved; the follow-up form stays open. */
			detailsError?: string;
	  }
	| {
			placement: string;
			ok: false;
			message?: string;
			emailError?: string;
			email?: string;
			/** Echoed back so a no-JS retry (whose URL lost ?ref=) still records where they came from. */
			source?: string;
	  };
