// Small client/server-safe helpers.
// TODO: add as needed.
export const formatInr = (rupees: number) =>
	new Intl.NumberFormat('en-IN', {
		style: 'currency',
		currency: 'INR',
		maximumFractionDigits: 0
	}).format(rupees);
