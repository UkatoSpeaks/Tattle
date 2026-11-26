<!-- Site footer. -->
<script lang="ts">
	import Wordmark from './Wordmark.svelte';

	const links = [
		{ href: '/privacy', label: 'Privacy' },
		{ href: '/terms', label: 'Terms' },
		{ href: '/refund', label: 'Refunds' },
		{ href: '/contact', label: 'Contact' }
	];
</script>

<footer class="mx-auto max-w-6xl px-5 py-12 sm:px-8">
	<div class="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<Wordmark />
			<p class="mt-2 text-sm text-ink-soft">Greets every lead, guards every site.</p>
		</div>
		<nav aria-label="Footer">
			<ul class="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
				{#each links as link (link.href)}
					<li>
						<a href={link.href} class="inline-flex min-h-11 items-center hover:text-ink">
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</div>
	<div
		class="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-sm text-stone-500 sm:flex-row sm:justify-between"
	>
		<p>© {new Date().getFullYear()} Doorman</p>
		<p>Made in India</p>
	</div>
</footer>
