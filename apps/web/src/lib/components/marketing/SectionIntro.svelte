<!-- Section heading + optional lede. No eyebrow label: the heading carries the section. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { id, title, children }: { id: string; title: string; children?: Snippet } = $props();
</script>

<div class="max-w-2xl">
	<h2
		{id}
		class="font-display text-[2.1rem] leading-[1.05] font-extrabold tracking-[-0.02em] text-balance sm:text-5xl"
	>
		{title}
	</h2>
	{#if children}
		<p class="mt-4 text-lg leading-relaxed text-ink-soft">{@render children()}</p>
	{/if}
</div>
