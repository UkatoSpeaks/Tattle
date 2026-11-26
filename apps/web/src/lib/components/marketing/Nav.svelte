<!-- Top navigation. Section links are absolute (/#…) so they work from the legal pages too. -->
<script lang="ts">
	import Wordmark from './Wordmark.svelte';

	let { signedIn = false }: { signedIn?: boolean } = $props();

	const links = [
		{ href: '/#how', label: 'How it works' },
		{ href: '/#report', label: 'Example report' },
		{ href: '/#pricing', label: 'Pricing' },
		{ href: '/#faq', label: 'FAQ' }
	];
</script>

<header class="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur-md">
	<nav
		aria-label="Main"
		class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8"
	>
		<a href="/" aria-label="Doorman home" class="inline-flex min-h-11 items-center"><Wordmark /></a>
		<ul class="hidden items-center gap-7 text-sm text-ink-soft md:flex">
			{#each links as link (link.href)}
				<li><a href={link.href} class="transition-colors hover:text-ink">{link.label}</a></li>
			{/each}
		</ul>
		<div class="flex items-center gap-1 sm:gap-3">
			{#if signedIn}
				<a
					href="/app"
					class="inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-stone-700"
				>
					Dashboard
				</a>
			{:else}
				<a
					href="/login"
					class="inline-flex min-h-11 items-center px-2 text-sm font-medium text-ink-soft hover:text-ink"
				>
					Log in
				</a>
				<a
					href="/#waitlist"
					class="inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-stone-700"
				>
					Join the waitlist
				</a>
			{/if}
		</div>
	</nav>
</header>
