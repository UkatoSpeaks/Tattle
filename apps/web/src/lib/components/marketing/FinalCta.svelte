<!-- Closing ask (anchor: #waitlist). Its job differs from the hero's: answer "what am I signing up
     for" plainly, then take the email. -->
<script lang="ts">
	import type { WaitlistResult } from '#lib/waitlist.ts';
	import WaitlistForm from './WaitlistForm.svelte';

	let { form, source }: { form: WaitlistResult | null | undefined; source: string | null } =
		$props();
</script>

<section id="waitlist" aria-labelledby="cta-title" class="px-3 pb-3 sm:px-5 sm:pb-5">
	<div
		class="mx-auto grid max-w-6xl gap-10 rounded-[2rem] border border-line bg-paper-deep px-5 py-16 sm:px-10 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-14"
	>
		<div>
			<h2
				id="cta-title"
				class="font-display text-[2.3rem] leading-[1.02] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl"
			>
				Turn every website you build into monthly income.
			</h2>
			<dl class="mt-8 grid gap-4 text-ink-soft sm:grid-cols-3 lg:grid-cols-1">
				<div>
					<dt class="font-medium text-ink">One email to join</dt>
					<dd class="text-sm">Just your email. No card, no payment.</dd>
				</div>
				<div>
					<dt class="font-medium text-ink">Invites in signup order</dt>
					<dd class="text-sm">We'll email you before your batch opens.</dd>
				</div>
				<div>
					<dt class="font-medium text-ink">Leave anytime</dt>
					<dd class="text-sm">Ask and we'll delete your data.</dd>
				</div>
			</dl>
		</div>
		<div class="self-center">
			<WaitlistForm placement="final" {form} {source} submitLabel="Join the waitlist" />
		</div>
	</div>
</section>
