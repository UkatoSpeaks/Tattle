<script lang="ts">
	import LegalPage from '#lib/components/marketing/LegalPage.svelte';
	import { CONTACT_EMAIL } from '#lib/config.ts';
</script>

<LegalPage title="Contact" updated="26 November 2026">
	<p>Doorman is being built in India. The quickest way to reach us is email:</p>
	<p class="font-display text-2xl font-semibold">
		<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>
	</p>

	<h2>Data requests</h2>
	<p>
		To see, correct or delete your waitlist data, email us from the address you signed up with. See
		the <a href="/privacy">privacy policy</a> for details.
	</p>
</LegalPage>
