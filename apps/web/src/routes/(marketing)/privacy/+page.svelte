<script lang="ts">
	import LegalPage from '#lib/components/marketing/LegalPage.svelte';
	import { CONTACT_EMAIL } from '#lib/config.ts';
</script>

<LegalPage title="Privacy policy" updated="26 November 2026">
	<p>
		Doorman is not launched yet. Right now the only personal data we collect is what you give us
		when you join the waitlist. This page explains what that is and what we do with it, in plain
		English.
	</p>

	<h2>What we collect</h2>
	<ul>
		<li>Your name and email address.</li>
		<li>
			Your answers to two questions: how many client sites you manage, and whether you charge
			maintenance.
		</li>
		<li>How you found us, if the link you used said so (for example <code>?ref=x</code>).</li>
	</ul>
	<p>
		We also use your IP address for a few minutes to stop abuse of the signup form (rate limiting).
		We don't store it with your waitlist entry.
	</p>

	<h2>Why we collect it</h2>
	<ul>
		<li>To email you about Doorman's launch and your early-access offer.</li>
		<li>To understand who wants Doorman, so we build the right thing.</li>
	</ul>
	<p>We won't send you unrelated marketing, and we never sell or rent your data.</p>

	<h2>Where it's stored</h2>
	<p>
		Waitlist data is stored in a managed Postgres database (Neon), and the website runs on
		Cloudflare. Both act as our service providers and only process data to run Doorman.
	</p>

	<h2>How long we keep it</h2>
	<p>
		Until Doorman launches and you've had a chance to sign up, or until you ask us to delete it,
		whichever comes first.
	</p>

	<h2>Your rights</h2>
	<p>
		You can ask us to show you, correct, or delete your data at any time. Email
		<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a> from the address you signed up with and we'll
		act on it promptly. We aim to follow India's Digital Personal Data Protection Act, 2023; this policy
		will be updated before launch to reflect it in full.
	</p>

	<h2>Contact</h2>
	<p>
		Questions or complaints about your data: <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.
	</p>
</LegalPage>
