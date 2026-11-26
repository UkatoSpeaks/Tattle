<!-- Public client inbox shell. No preloading: the list load records "last opened" and must only run on a
     real visit, not on hover. -->
<script lang="ts">
	let { children } = $props();
</script>

<svelte:head><meta name="robots" content="noindex, nofollow" /></svelte:head>

<div
	data-sveltekit-preload-data="off"
	class="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 sm:px-6"
>
	{@render children()}
</div>
