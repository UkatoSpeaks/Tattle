<!-- The lead alert email as one inbox row (mobile hero). Illustrative data. -->
<script lang="ts">
	let { class: className = '' }: { class?: string } = $props();
</script>

<div class="rounded-2xl bg-white p-3.5 text-ink {className}">
	<div class="flex items-center gap-2 text-[11px] text-stone-500">
		<span
			aria-hidden="true"
			class="grid size-5 place-items-center rounded-full bg-ink text-[9px] font-bold text-paper"
		>
			SM
		</span>
		<span class="font-semibold text-ink">Studio Mehta (via Doorman)</span>
		<span class="ml-auto">now</span>
	</div>
	<p class="mt-1.5 text-[13px] leading-snug font-semibold">
		New enquiry from your website: Priya Nair
	</p>
	<p class="truncate text-[13px] leading-snug text-stone-600">
		Need a quote for braces for my son. Do you have Saturday slots?
	</p>
</div>
