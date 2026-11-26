// App-wide constants shared by web and worker.
// TODO: add more as features land.
export const APP_NAME = 'Doorman';
export const TAGLINE = 'Greets every lead, guards every site.';

// Waitlist answer options — single source for the DB enums, server validation and the form UI.
export const SITES_MANAGED = ['1-3', '4-10', '10+'] as const;
export const CHARGES_MAINTENANCE = ['yes', 'no', 'want_to'] as const;
export type SitesManaged = (typeof SITES_MANAGED)[number];
export type ChargesMaintenance = (typeof CHARGES_MAINTENANCE)[number];
