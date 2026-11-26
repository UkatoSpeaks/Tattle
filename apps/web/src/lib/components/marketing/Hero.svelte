<!-- Above the fold: headline, pitch, email-only signup, and the lead notification (phone on desktop). -->
<script lang="ts">
	import type { WaitlistResult } from '#lib/waitlist.ts';
	import LeadNotification from './LeadNotification.svelte';
	import PhoneMock from './PhoneMock.svelte';
	import WaitlistForm from './WaitlistForm.svelte';

	let { form, source }: { form: WaitlistResult | null | undefined; source: string | null } =
		$props();
</script>

<section aria-labelledby="hero-title">
	<div
		class="mx-auto grid max-w-6xl gap-12 px-5 pt-10 pb-20 sm:px-8 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pt-20 lg:pb-28"
	>
		<div>
			<p
				class="inline-flex items-center gap-2.5 rounded-full border border-line bg-white px-3 py-1 text-[13px] font-medium sm:text-sm"
			>
				<span
					aria-hidden="true"
					class="size-2 shrink-0 rounded-full bg-bell motion-safe:animate-[ring_1.8s_ease-out_0.8s_3]"
				></span>
				<span>
					First 50: 50% off for life <span class="text-ink-soft">(terms to be confirmed)</span>
				</span>
			</p>
			<h1
				id="hero-title"
				class="mt-6 font-display text-[2.6rem] leading-[0.95] font-extrabold tracking-[-0.025em] text-balance sm:text-6xl lg:text-[4.5rem]"
			>
				Greets every lead.<br /><span class="text-bell-deep">Guards every site.</span>
			</h1>
			<p class="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">
				Contact forms that deliver every lead, and alerts before a client's site goes down. Turn
				every website you build into monthly income.
			</p>

			<figure class="mt-8 max-w-sm lg:hidden">
				<div aria-hidden="true">
					<LeadNotification
						class="border border-line shadow-[0_12px_32px_-16px_rgb(28_25_23/0.35)]"
					/>
				</div>
				<figcaption class="mt-2 text-xs text-stone-600">
					Example notification. Sharma Dental is a made-up client.
				</figcaption>
			</figure>

			<div class="mt-8 max-w-xl">
				<WaitlistForm placement="hero" {form} {source} />
			</div>
		</div>
		<figure class="hidden lg:block">
			<PhoneMock />
			<figcaption class="mt-6 text-center text-xs text-stone-600">
				Example notifications. Sharma Dental is a made-up client.
			</figcaption>
		</figure>
	</div>
</section>
