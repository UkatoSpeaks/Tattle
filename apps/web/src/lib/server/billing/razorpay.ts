// Razorpay Subscriptions client (UPI Autopay) + webhook signature verification.
// TODO: implement. Verify webhook HMAC with RAZORPAY_WEBHOOK_SECRET before trusting any payload.
export async function verifyWebhookSignature(_body: string, _signature: string): Promise<boolean> {
	return false;
}
