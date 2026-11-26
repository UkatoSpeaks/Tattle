<!-- Pricing cards (pre-launch). Prices come from @doorman/shared PLANS; feature lists are explicit
     (no "everything in X") so no limit is implied that hasn't been decided. -->
<script lang="ts">
	import { PLANS, yearlyPriceInr, type PlanId } from '@doorman/shared';
	import { formatInr } from '#lib/utils/index.ts';
	import SectionIntro from './SectionIntro.svelte';

	const core = ['Spam filter', 'Push + email alerts', 'Uptime, SSL & domain alerts'];
	const cards: { id: PlanId; blurb: string; features: string[]; featured?: boolean }[] = [
		{
			id: 'free',
			blurb: 'Try it on one client site.',
			features: [
				'1 client site',
				`${PLANS.free.submissionsPerMonth.toLocaleString('en-IN')} leads a month`,
				...core
			]
		},
		{
			id: 'freelancer',
			blurb: 'For freelancers with a growing client list.',
			features: [
				'10 client sites',
				`${PLANS.freelancer.submissionsPerMonth.toLocaleString('en-IN')} leads a month`,
				...core,
				'Client lead inbox links',
				'Monthly client reports'
			],
			featured: true
		},
		{
			id: 'agency',
			blurb: 'For small agencies and teams.',
			features: [
				'Unlimited client sites',
				`${PLANS.agency.submissionsPerMonth.toLocaleString('en-IN')} leads a month`,
				...core,
				'Client lead inbox links',
				'Monthly client reports, without the Doorman badge',
				'Team access'
			]
		}
	];
</script>

<section id="pricing" aria-labelledby="pricing-title" class="border-t border-line">
	<div class="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
		<SectionIntro id="pricing-title" title="Priced in rupees. Pays for itself with one client.">
			Coming soon. Pay monthly with UPI Autopay, or yearly and get 2 months free. The first 50 on
			the waitlist get 50% off for life (terms to be confirmed).
		</SectionIntro>

		<ul class="mt-12 grid gap-4 lg:grid-cols-3">
			{#each cards as card (card.id)}
				{@const plan = PLANS[card.id]}
				<li
					class={[
						'flex flex-col rounded-2xl border p-6 sm:p-7',
						card.featured
							? 'border-ink bg-white shadow-[0_24px_48px_-28px_rgb(28_25_23/0.35)]'
							: 'border-line bg-paper'
					]}
				>
					<h3 class="font-display text-xl font-semibold tracking-tight">{plan.name}</h3>
					<p class="mt-1 text-sm text-ink-soft">{card.blurb}</p>
					<p class="mt-6 font-display text-5xl font-extrabold tracking-tight">
						{formatInr(plan.priceInr)}<span class="text-base font-medium text-ink-soft">
							/month
						</span>
					</p>
					<p class="mt-1 min-h-5 text-sm text-ink-soft">
						{#if plan.priceInr > 0}
							or {formatInr(yearlyPriceInr(card.id))}/year ·
							<span class="font-medium text-bell-deep">2 months free</span>
						{/if}
					</p>
					<ul class="mt-6 mb-8 space-y-2.5 text-[15px]">
						{#each card.features as feature (feature)}
							<li class="flex gap-2.5">
								<svg
									viewBox="0 0 24 24"
									aria-hidden="true"
									class="mt-0.5 size-4.5 shrink-0 fill-none stroke-bell-deep stroke-[2.25]"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path d="M20 6 9 17l-5-5" />
								</svg>
								{feature}
							</li>
						{/each}
					</ul>
					<a
						href="/#waitlist"
						class={[
							'mt-auto rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors',
							card.featured
								? 'bg-bell text-ink hover:bg-amber-400'
								: 'border border-line bg-white hover:border-stone-400'
						]}
					>
						Join the waitlist<span class="sr-only"> for the {plan.name} plan</span>
					</a>
				</li>
			{/each}
		</ul>
		<p class="mt-6 text-sm text-stone-500">Prices and limits may change before launch.</p>
	</div>
</section>
