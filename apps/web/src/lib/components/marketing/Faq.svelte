<!-- FAQ using native <details>: keyboard + screen-reader friendly, works without JS. -->
<script lang="ts">
	import SectionIntro from './SectionIntro.svelte';

	const faqs = [
		{
			q: 'Do I need a backend or a server?',
			a: "No. Set your form's action to your Doorman link and you're done. Nothing to host, no PHP mail, no API keys sitting in your client's site."
		},
		{
			q: 'Which sites does it work with?',
			a: "Anything with a form: plain HTML, React, Next.js, SvelteKit, WordPress and Webflow. We'll publish copy-paste snippets for each."
		},
		{
			q: 'How is this different from a form service or an uptime monitor?',
			a: 'Those each do one job and report to you. Doorman does both for every client site, then turns the month into a report your client can read. That report is what makes a maintenance fee easy to charge.'
		},
		{
			q: "Is my clients' data safe?",
			a: "Submissions travel over HTTPS and are stored in a managed Postgres database with encryption at rest. Only you, and the client you share an inbox link with, can see them. We never sell or share data. We'll publish exactly where data is stored before launch."
		},
		{
			q: 'What happens to spam?',
			a: "Hidden bot traps, timing checks, rate limits and content rules stop most of it at the door. Anything flagged goes to a spam folder you can review. It never triggers an alert or shows up in your client's inbox."
		},
		{
			q: 'Can my clients see their leads?',
			a: "Yes. Each client gets a private, read-only inbox link, with an optional password and expiry. They don't need an account."
		},
		{
			q: 'What happens after I join the waitlist?',
			a: "Nothing to pay. We're building Doorman now, and invites go out in batches, in signup order. We'll email you before your batch opens. Nothing is charged until you choose a plan."
		}
	];
</script>

<section id="faq" aria-labelledby="faq-title" class="border-t border-line">
	<div class="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.8fr_1.2fr]">
		<SectionIntro id="faq-title" title="Questions, answered." />
		<div class="divide-y divide-line border-y border-line">
			{#each faqs as faq (faq.q)}
				<details class="group">
					<summary
						class="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg font-semibold tracking-tight [&::-webkit-details-marker]:hidden"
					>
						{faq.q}
						<svg
							viewBox="0 0 24 24"
							aria-hidden="true"
							class="size-5 shrink-0 fill-none stroke-ink-soft stroke-2 transition-transform group-open:rotate-45"
							stroke-linecap="round"
						>
							<path d="M12 5v14M5 12h14" />
						</svg>
					</summary>
					<p class="-mt-1 max-w-[65ch] pr-10 pb-6 leading-relaxed text-ink-soft">{faq.a}</p>
				</details>
			{/each}
		</div>
	</div>
</section>
