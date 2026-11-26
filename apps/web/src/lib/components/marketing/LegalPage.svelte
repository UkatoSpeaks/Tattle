<!-- Wrapper for the draft legal pages: title, last-updated date, draft notice, simple prose styles. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, updated, children }: { title: string; updated: string; children: Snippet } =
		$props();
</script>

<svelte:head><title>{title} · Doorman</title></svelte:head>

<article class="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-20">
	<p
		role="note"
		class="rounded-lg border border-bell/40 bg-bell-soft px-4 py-3 text-sm font-medium text-ink"
	>
		Draft — will be finalised before launch.
	</p>
	<h1 class="mt-8 font-display text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">{title}</h1>
	<p class="mt-3 text-sm text-stone-500">Last updated: {updated}</p>
	<div
		class="mt-10 space-y-4 leading-relaxed text-ink-soft [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-2 [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-1.5"
	>
		{@render children()}
	</div>
</article>
