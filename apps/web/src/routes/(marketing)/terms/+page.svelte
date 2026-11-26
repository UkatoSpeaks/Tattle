<script lang="ts">
	import LegalPage from '#lib/components/marketing/LegalPage.svelte';
	import { CONTACT_EMAIL } from '#lib/config.ts';
</script>

<LegalPage title="Terms of service" updated="26 November 2026">
	<p>
		These are starter terms for Doorman's pre-launch website and waitlist. Full terms for the paid
		product will be published before launch.
	</p>

	<h2>The waitlist</h2>
	<ul>
		<li>Joining the waitlist is free and doesn't commit you to anything.</li>
		<li>
			It doesn't guarantee access on a particular date. We'll invite people in batches, roughly in
			signup order.
		</li>
		<li>
			Early-access offers mentioned on the site (such as 50% off for the first 50 signups) will be
			confirmed in writing, with their exact terms, before you're asked to pay anything.
		</li>
		<li>One entry per person. We may remove entries that look automated or fake.</li>
	</ul>

	<h2>Using this website</h2>
	<p>
		Please don't try to break, overload or misuse the site or the signup form. Product details and
		prices shown here may change before launch.
	</p>

	<h2>Liability</h2>
	<p>
		The website is provided as-is while Doorman is in development. To the extent the law allows,
		we're not liable for losses arising from using this pre-launch site.
	</p>

	<h2>Governing law</h2>
	<p>These terms are governed by the laws of India.</p>

	<h2>Contact</h2>
	<p><a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a></p>
</LegalPage>
