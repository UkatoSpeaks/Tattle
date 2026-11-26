<script lang="ts">
	import Footer from '#lib/components/marketing/Footer.svelte';
	import Nav from '#lib/components/marketing/Nav.svelte';

	let { data, children } = $props();
</script>

<a
	href="#main"
	class="sr-only z-50 rounded-md bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
>
	Skip to content
</a>
<Nav signedIn={data.signedIn} />
<main id="main">
	{@render children()}
</main>
<Footer />
