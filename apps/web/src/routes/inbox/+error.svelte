<!-- One neutral page for unknown, revoked and expired links: it never says which. -->
<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>Link not available</title></svelte:head>

<main class="flex flex-1 flex-col justify-center py-16">
	<h1 class="font-display text-2xl font-extrabold tracking-[-0.01em]">
		{page.status === 404 ? "This link isn't available" : 'Something went wrong'}
	</h1>
	<p class="mt-2 text-ink-soft">
		{page.status === 404
			? 'It may have expired or been turned off. Ask the person who sent it to you for a new one.'
			: 'Please try again in a moment.'}
	</p>
</main>
