// Alerting helpers for jobs (email via Resend, web push).
// TODO: implement once notify logic exists; consider sharing with apps/web/src/lib/server/notify.
import type { Env } from '../env';

export async function sendAlert(_env: Env, _userId: string, _message: string): Promise<void> {
	// TODO: implement.
}
