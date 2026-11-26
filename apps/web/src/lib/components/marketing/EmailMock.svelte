<!-- The lead alert email as the client receives it (mirrors notify/lead-email.ts). Illustrative data. -->
<script lang="ts">
	const fields = [
		{ key: 'name', value: 'Priya Nair' },
		{ key: 'email', value: 'priya.nair@gmail.com' },
		{ key: 'phone', value: '+91 98765 43210' },
		{ key: 'message', value: 'Need a quote for braces for my son. Do you have Saturday slots?' }
	];
</script>

<div
	role="img"
	aria-label="Illustration: the lead alert email. From Studio Mehta (via Doorman) to frontdesk@sharmadental.in, subject New enquiry from your website: Priya Nair, with her message and a Reply button."
	class="relative mx-auto w-full max-w-[30rem]"
>
	<div aria-hidden="true" class="absolute -inset-10 -z-10 rounded-full bg-bell/20 blur-3xl"></div>
	<div
		aria-hidden="true"
		class="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_60px_-30px_rgb(28_25_23/0.35)]"
	>
		<div class="space-y-1 border-b border-line bg-paper/70 px-5 py-4 text-[13px]">
			<p class="flex gap-2">
				<span class="w-14 shrink-0 text-stone-500">From</span><span class="font-semibold">
					Studio Mehta (via Doorman)
				</span>
			</p>
			<p class="flex gap-2">
				<span class="w-14 shrink-0 text-stone-500">To</span><span>frontdesk@sharmadental.in</span>
			</p>
			<p class="flex gap-2">
				<span class="w-14 shrink-0 text-stone-500">Reply-To</span><span>priya.nair@gmail.com</span>
			</p>
		</div>
		<div class="px-5 pt-4 pb-5">
			<div class="flex items-baseline justify-between gap-3">
				<p class="font-semibold">New enquiry from your website: Priya Nair</p>
				<span class="shrink-0 text-xs text-stone-500">now</span>
			</div>
			<p class="mt-2 text-[13px] text-ink-soft">
				Someone filled in the contact form on your website. Reply to this email to answer them
				directly.
			</p>
			<dl class="mt-3 divide-y divide-line border-y border-line text-[13px]">
				{#each fields as f (f.key)}
					<div class="flex gap-3 py-2">
						<dt class="w-16 shrink-0 text-stone-500">{f.key}</dt>
						<dd class="min-w-0">{f.value}</dd>
					</div>
				{/each}
			</dl>
			<div class="mt-4 flex items-center justify-between gap-3">
				<span
					class="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-[13px] font-medium text-paper"
				>
					<svg
						viewBox="0 0 24 24"
						class="size-3.5 fill-none stroke-current stroke-2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
					</svg>
					Reply to Priya
				</span>
				<span class="text-[11px] text-stone-400">Sent by Doorman</span>
			</div>
		</div>
	</div>
</div>
