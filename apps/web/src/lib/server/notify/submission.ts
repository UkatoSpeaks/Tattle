// Notification hook for a new (non-spam, non-locked) lead. Called via waitUntil so the visitor's
// response isn't delayed. TODO(next task): email the client/freelancer via Resend + web push.
export async function notifySubmission(submissionId: string): Promise<void> {
	console.info(`[notify] new lead ${submissionId} (notifications not built yet)`);
}
