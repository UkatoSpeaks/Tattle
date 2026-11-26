<script lang="ts">
	import LegalPage from '#lib/components/marketing/LegalPage.svelte';
	import { CONTACT_EMAIL } from '#lib/config.ts';
</script>

<LegalPage title="Refund & cancellation policy" updated="26 November 2026">
	<p>
		Doorman isn't taking payments yet. Joining the waitlist is free, so there's nothing to refund
		today.
	</p>

	<h2>When paid plans launch</h2>
	<ul>
		<li>
			Plans will be billed monthly or yearly in Indian rupees through Razorpay (including UPI
			Autopay).
		</li>
		<li>You'll be able to cancel anytime from your dashboard. Cancelling stops future charges.</li>
		<li>
			Our exact refund terms (including for yearly plans) will be published here before we take any
			payment.
		</li>
	</ul>

	<h2>Questions</h2>
	<p><a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a></p>
</LegalPage>
