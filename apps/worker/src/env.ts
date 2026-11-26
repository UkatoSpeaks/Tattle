// Bindings and secrets available to the worker.
export interface Env {
	DATABASE_URL: string;
	RESEND_API_KEY: string;
	EMAIL_FROM: string;
}
