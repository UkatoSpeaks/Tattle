<!-- Client inbox frame: the freelancer's brand on top, a small "via Doorman" line below (hidden on Agency). -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		brand,
		children
	}: {
		brand: { name: string | null; logoUrl: string | null; badge: boolean };
		children: Snippet;
	} = $props();
</script>

<header class="flex min-h-16 items-center gap-3 border-b border-line py-3">
	{#if brand.logoUrl}
		<img
			src={brand.logoUrl}
			alt={brand.name ?? ''}
			referrerpolicy="no-referrer"
			class="h-8 w-auto max-w-40 object-contain"
		/>
	{/if}
	{#if brand.name}<span class="truncate font-semibold">{brand.name}</span>{/if}
</header>

<main class="flex-1 py-6">
	{@render children()}
</main>

{#if brand.badge}
	<footer class="py-6 text-center text-xs text-stone-600">via Doorman</footer>
{/if}
