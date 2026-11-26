<!-- "What could you charge" calculator. Client-side only; SSR renders the default numbers.
     Cost uses the cheapest plan that includes monthly reports (Free doesn't), so the maths stays honest. -->
<script lang="ts">
	import { PLANS } from '@doorman/shared';
	import { formatInr } from '#lib/utils/index.ts';
	import SectionIntro from './SectionIntro.svelte';

	const MAX_SITES = 30;
	const MIN_FEE = 500;
	const MAX_FEE = 5000;

	let sites = $state(8);
	let fee = $state(1500);

	const monthly = $derived(sites * fee);
	const plan = $derived(sites <= PLANS.freelancer.clients ? PLANS.freelancer : PLANS.agency);
	const fill = (value: number, min: number, max: number) =>
		`${((value - min) / (max - min)) * 100}%`;
</script>

<section aria-labelledby="calc-title">
	<div
		class="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:items-center"
	>
		<SectionIntro id="calc-title" title="What could your sites earn you each month?">
			You probably already keep client sites alive for free. The monthly report turns that work into
			something clients pay for.
		</SectionIntro>

		<div
			class="rounded-3xl border border-line bg-white p-6 shadow-[0_20px_40px_-24px_rgb(28_25_23/0.25)] sm:p-8"
		>
			<div class="space-y-5">
				<div>
					<div class="flex items-baseline justify-between gap-4">
						<label for="calc-sites" class="font-medium">Client sites you look after</label>
						<span class="font-display text-2xl font-semibold tabular-nums">{sites}</span>
					</div>
					<input
						id="calc-sites"
						type="range"
						min="1"
						max={MAX_SITES}
						bind:value={sites}
						class="range"
						style="--fill: {fill(sites, 1, MAX_SITES)}"
					/>
				</div>
				<div>
					<div class="flex items-baseline justify-between gap-4">
						<label for="calc-fee" class="font-medium">Maintenance fee per site, per month</label>
						<span class="font-display text-2xl font-semibold tabular-nums">{formatInr(fee)}</span>
					</div>
					<input
						id="calc-fee"
						type="range"
						min={MIN_FEE}
						max={MAX_FEE}
						step="100"
						bind:value={fee}
						aria-valuetext={formatInr(fee)}
						class="range"
						style="--fill: {fill(fee, MIN_FEE, MAX_FEE)}"
					/>
				</div>
			</div>

			<div class="mt-6 border-t border-dashed border-line pt-6">
				<p class="text-ink-soft">You could charge</p>
				<p
					aria-live="polite"
					class="font-display text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl"
				>
					{formatInr(monthly)}<span class="text-2xl font-semibold text-ink-soft">/month</span>
				</p>
				<p class="mt-2 text-ink-soft">
					That's <span class="font-medium text-ink">{formatInr(monthly * 12)}</span> a year. Doorman
					would cost <span class="font-medium text-ink">{formatInr(plan.priceInr)}/month</span> on
					the {plan.name} plan{#if plan === PLANS.agency}, which covers unlimited client sites{:else},
						which includes monthly reports{/if}.
				</p>
				<a
					href="#waitlist"
					class="mt-5 inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline decoration-bell decoration-2 underline-offset-4 hover:decoration-ink"
				>
					Join the waitlist <span aria-hidden="true">→</span>
				</a>
				{#if sites === 1}
					<p class="mt-2 text-sm text-stone-500">
						The Free plan covers one site too, but doesn't include monthly reports.
					</p>
				{/if}
			</div>
		</div>
	</div>
</section>
