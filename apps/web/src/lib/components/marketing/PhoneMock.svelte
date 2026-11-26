<!-- Phone lock screen showing Doorman notifications. Pure markup, no images. Illustrative data. -->
<script lang="ts">
	import LeadNotification from './LeadNotification.svelte';
</script>

<div
	role="img"
	aria-label="Illustration: a phone lock screen with a Doorman notification, New lead — Sharma Dental: Priya wants a quote"
	class="relative mx-auto w-full max-w-[320px]"
>
	<div aria-hidden="true" class="absolute -inset-10 -z-10 rounded-full bg-bell/25 blur-3xl"></div>
	<div aria-hidden="true" class="rounded-[2.9rem] bg-ink p-2.5 shadow-2xl shadow-stone-900/25">
		<div
			class="relative aspect-[9/17] overflow-hidden rounded-[2.35rem] px-3.5 text-paper"
			style="background: radial-gradient(120% 70% at 50% 0%, #5a3b12 0%, #2a211b 55%, #1c1917 100%)"
		>
			<div class="flex items-center justify-between px-3 pt-3.5 text-[11px] font-semibold">
				<span>10:24</span>
				<span
					class="absolute top-2.5 left-1/2 h-6 w-[5.5rem] -translate-x-1/2 rounded-full bg-black"
				></span>
				<span class="h-2 w-3 rounded-[2px] border border-paper/80"></span>
			</div>

			<div class="mt-10 text-center">
				<p class="text-xs font-medium text-paper/70">Tuesday, 14 January</p>
				<p class="font-display text-6xl leading-none font-semibold tracking-tight">10:24</p>
			</div>

			<div class="mt-10 space-y-2">
				<LeadNotification class="shadow-lg" />
				<div class="rounded-2xl bg-white/12 p-3">
					<p class="flex text-[10px] font-semibold tracking-wide text-paper/60">
						SITE GUARD <span class="ml-auto font-normal tracking-normal">2h ago</span>
					</p>
					<p class="mt-1 text-[12px] leading-snug text-paper/90">
						guptasweets.in: SSL certificate renewed
					</p>
				</div>
				<div class="rounded-2xl bg-white/8 p-3">
					<p class="flex text-[10px] font-semibold tracking-wide text-paper/50">
						MONTHLY REPORT <span class="ml-auto font-normal tracking-normal">1 Jan</span>
					</p>
					<p class="mt-1 text-[12px] leading-snug text-paper/75">
						Sharma Dental · 99.98% uptime · 42 leads
					</p>
				</div>
			</div>

			<div class="absolute inset-x-8 bottom-9 flex justify-between">
				<span class="size-11 rounded-full bg-white/12"></span>
				<span class="size-11 rounded-full bg-white/12"></span>
			</div>
			<div
				class="absolute bottom-2 left-1/2 h-1 w-28 -translate-x-1/2 rounded-full bg-paper/80"
			></div>
		</div>
	</div>
</div>
