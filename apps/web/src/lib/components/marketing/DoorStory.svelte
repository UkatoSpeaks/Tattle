<!-- One lead's journey through Doorman, as a timeline: knock → greet → log → guard → report.
     Replaces separate problem / how-it-works / features sections. The dots light up as each step
     scrolls in (the page's one authored motion moment); without JS they are lit from the start. -->
<script lang="ts">
	import { PUBLIC_BASE_URL } from '$app/env/public';
	import { reveal } from '#lib/reveal.ts';

	const chip = 'rounded-md px-2 py-0.5 text-xs font-medium';
</script>

<section id="how" aria-labelledby="how-title" class="border-t border-line">
	<div class="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
		<div class="max-w-2xl">
			<h2
				id="how-title"
				class="font-display text-[2.1rem] leading-[1.05] font-extrabold tracking-[-0.02em] text-balance sm:text-5xl"
			>
				What happens when a lead knocks
			</h2>
			<p class="mt-4 text-lg leading-relaxed text-ink-soft">
				A contact form on a static site has nowhere to send. Leads land in spam or an inbox nobody
				checks, and you got paid once, at launch. Doorman stands at the door.
			</p>
			<p class="mt-3 text-sm text-stone-600">Examples below use a made-up clinic, Sharma Dental.</p>
		</div>

		<ol class="door-steps mt-14 sm:mt-16">
			<li use:reveal class="door-step">
				{@render marker('10:24:03', 'Knock')}
				<div class="door-body">
					<p class="door-lede">A visitor fills in your client's contact form.</p>
					<p class="mt-1.5 text-ink-soft">
						The form sends to your Doorman link. Plain HTML, React, Next.js, SvelteKit, WordPress or
						Webflow. Nothing to host, nothing to install.
					</p>
				</div>
				<pre
					class="door-artifact overflow-x-auto rounded-xl border border-line bg-white p-4 font-mono text-[11.5px] leading-relaxed text-ink-soft sm:text-[12.5px]"><code
						>&lt;form method="POST" action=
  "<span class="text-bell-deep">{PUBLIC_BASE_URL}/f/k7x2p</span>"&gt;</code
					></pre>
			</li>

			<li use:reveal={60} class="door-step">
				{@render marker('10:24:04', 'Greet')}
				<div class="door-body">
					<p class="door-lede">Doorman checks it's a real person, then emails it straight over.</p>
					<p class="mt-1.5 text-ink-soft">
						Bots are stopped at the door. Real leads land in your client's inbox (or yours) within
						seconds, and a reply goes straight to the visitor.
					</p>
				</div>
				<div class="door-artifact rounded-xl border border-line bg-white p-4">
					<div class="flex items-baseline justify-between gap-3 text-sm">
						<span class="font-semibold">Priya Nair</span>
						<span class="text-stone-500 tabular-nums">10:24</span>
					</div>
					<p class="mt-1 text-sm text-ink-soft">
						"Need a quote for braces for my son. Do you have Saturday slots?"
					</p>
					<div class="mt-3 flex flex-wrap gap-1.5">
						<span class="{chip} bg-bell-soft text-bell-deep">Real person</span>
						<span class="{chip} bg-paper-deep text-ink-soft">Emailed to Sharma Dental</span>
						<span class="{chip} bg-paper-deep text-ink-soft">Reply goes to Priya</span>
					</div>
				</div>
			</li>

			<li use:reveal={60} class="door-step">
				{@render marker('10:24:04', 'Log')}
				<div class="door-body">
					<p class="door-lede">It's saved in your client's private lead inbox.</p>
					<p class="mt-1.5 text-ink-soft">
						Each client gets their own read-only link, with an optional password and expiry. No
						account, no app, nothing to forget.
					</p>
				</div>
				<div class="door-artifact overflow-hidden rounded-xl border border-line bg-white text-sm">
					<p class="flex items-center justify-between border-b border-line px-4 py-2.5">
						<span class="font-semibold">Sharma Dental · Leads</span>
						<span class="text-xs text-stone-500">Private link</span>
					</p>
					<ul class="divide-y divide-line">
						<li class="flex justify-between gap-3 px-4 py-2.5">
							<span class="truncate">
								<span class="font-medium">Priya Nair</span> · Braces quote
							</span>
							<span class="shrink-0 text-stone-500">Today</span>
						</li>
						<li class="flex justify-between gap-3 px-4 py-2.5">
							<span class="truncate">
								<span class="font-medium">Rahul Kulkarni</span> · Cleaning for two
							</span>
							<span class="shrink-0 text-stone-500">Mon</span>
						</li>
						<li class="flex justify-between gap-3 px-4 py-2.5">
							<span class="truncate"><span class="font-medium">Ananya S.</span> · Insurance?</span>
							<span class="shrink-0 text-stone-500">Sat</span>
						</li>
					</ul>
				</div>
			</li>

			<li use:reveal={60} class="door-step">
				{@render marker('All month', 'Guard')}
				<div class="door-body">
					<p class="door-lede">Meanwhile, Doorman watches the site itself.</p>
					<p class="mt-1.5 text-ink-soft">
						It checks the site is up every 5 minutes, and warns you weeks before an SSL certificate
						or domain expires, not after the client calls.
					</p>
				</div>
				<dl
					class="door-artifact divide-y divide-line rounded-xl border border-line bg-white text-sm"
				>
					<div class="flex justify-between gap-3 px-4 py-2.5">
						<dt>sharmadental.in</dt>
						<dd class="flex items-center gap-1.5 font-medium">
							<span aria-hidden="true" class="size-2 rounded-full bg-emerald-600"></span>Up, 2 min
							ago
						</dd>
					</div>
					<div class="flex justify-between gap-3 px-4 py-2.5">
						<dt>SSL certificate</dt>
						<dd class="font-medium">Renews in 41 days</dd>
					</div>
					<div class="flex justify-between gap-3 px-4 py-2.5">
						<dt>Domain</dt>
						<dd class="font-medium text-bell-deep">Renews in 63 days</dd>
					</div>
				</dl>
			</li>

			<li use:reveal={60} class="door-step">
				{@render marker('1st of the month', 'Report')}
				<div class="door-body">
					<p class="door-lede">Doorman writes the month up for your client.</p>
					<p class="mt-1.5 text-ink-soft">
						Under your name, not ours. It's the part that gets you paid.
						<a href="#report" class="font-medium text-ink underline">See an example report</a>
					</p>
				</div>
			</li>
		</ol>
	</div>
</section>

{#snippet marker(time: string, word: string)}
	<div class="door-marker">
		<span aria-hidden="true" class="door-dot"></span>
		<h3 class="font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{word}</h3>
		<p class="mt-1 font-mono text-xs text-stone-500 tabular-nums">{time}</p>
	</div>
{/snippet}

<style>
	/* Vertical rail on the left; on wide screens each step is word | text | artefact. */
	.door-steps {
		position: relative;
		display: grid;
		gap: 3.5rem;
	}
	.door-steps::before {
		content: '';
		position: absolute;
		left: 0.4375rem;
		top: 0.75rem;
		bottom: 0.75rem;
		width: 2px;
		background: var(--color-line);
	}
	.door-step {
		position: relative;
		display: grid;
		gap: 1rem;
		padding-left: 2.5rem;
	}
	.door-dot {
		position: absolute;
		left: 0;
		top: 0.7rem;
		width: 1rem;
		height: 1rem;
		border-radius: 999px;
		background: var(--color-bell);
		box-shadow: 0 0 0 5px var(--color-paper);
		transition: background-color 0.5s ease 0.15s;
	}
	/* Unlit until the step scrolls in (only when JS opted it in via .reveal). */
	:global(.door-step.reveal:not(.is-in)) .door-dot {
		background: var(--color-line);
	}
	.door-lede {
		font-weight: 600;
		font-size: 1.0625rem;
	}
	@media (min-width: 64rem) {
		.door-step {
			grid-template-columns: 12rem minmax(0, 1fr) minmax(0, 24rem);
			column-gap: 2.5rem;
			align-items: start;
		}
		.door-body {
			padding-top: 0.6rem;
		}
	}
</style>
