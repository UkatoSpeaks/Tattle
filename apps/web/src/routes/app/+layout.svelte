<!-- App shell: sidebar on wide screens, top bar + tab row on phones. -->
<script lang="ts">
	import { page } from '$app/state';
	import UsageMeter from '#lib/components/app/UsageMeter.svelte';
	import Wordmark from '#lib/components/marketing/Wordmark.svelte';

	let { data, children } = $props();

	const nav = [
		{
			href: '/app',
			label: 'Clients',
			match: (p: string) => p === '/app' || p.startsWith('/app/clients')
		},
		{ href: '/app/billing', label: 'Billing', match: (p: string) => p.startsWith('/app/billing') },
		{
			href: '/app/settings',
			label: 'Settings',
			match: (p: string) => p.startsWith('/app/settings')
		}
	];
	const current = (match: (p: string) => boolean) =>
		match(page.url.pathname) ? 'page' : undefined;
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<a
	href="#app-main"
	class="sr-only z-50 rounded-md bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
>
	Skip to content
</a>

<div class="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
	<!-- Phone / tablet: top bar + tabs -->
	<header class="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
		<div class="flex h-14 items-center justify-between px-4">
			<a href="/app" class="inline-flex min-h-11 items-center" aria-label="Doorman: clients">
				<Wordmark />
			</a>
			<div class="flex items-center gap-1">
				<UsageMeter compact used={data.usage.used} limit={data.usage.limit} />
				{@render logout('text-sm')}
			</div>
		</div>
		<nav aria-label="App" class="flex gap-1 overflow-x-auto px-2">
			{#each nav as item (item.href)}
				<a
					href={item.href}
					aria-current={current(item.match)}
					class="inline-flex min-h-11 items-center border-b-2 border-transparent px-3 text-sm font-medium text-ink-soft aria-[current=page]:border-bell aria-[current=page]:text-ink"
				>
					{item.label}
				</a>
			{/each}
		</nav>
	</header>

	<!-- Desktop: sidebar -->
	<aside
		class="sticky top-0 hidden h-dvh flex-col border-r border-line bg-paper-deep/60 px-4 py-6 lg:flex"
	>
		<a href="/app" class="inline-flex min-h-11 items-center px-2" aria-label="Doorman: clients">
			<Wordmark />
		</a>
		<nav aria-label="App" class="mt-8 grid gap-1">
			{#each nav as item (item.href)}
				<a
					href={item.href}
					aria-current={current(item.match)}
					class="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink-soft transition-colors hover:bg-white hover:text-ink aria-[current=page]:bg-white aria-[current=page]:text-ink aria-[current=page]:shadow-[0_1px_2px_rgb(28_25_23/0.06)]"
				>
					{item.label}
				</a>
			{/each}
		</nav>
		<div class="mt-auto px-2 pb-4">
			<UsageMeter used={data.usage.used} limit={data.usage.limit} />
		</div>
		<div class="border-t border-line px-2 pt-4 text-sm">
			<p class="truncate font-medium" title={data.user.email}>{data.user.email}</p>
			<p class="text-stone-600">{data.user.planName} plan</p>
			{@render logout('mt-2 text-sm')}
		</div>
	</aside>

	<main id="app-main" class="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
		<div class="mx-auto max-w-5xl">
			{@render children()}
		</div>
	</main>
</div>

{#snippet logout(extra: string)}
	<form method="POST" action="/logout">
		<button
			type="submit"
			class="inline-flex min-h-11 items-center font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline {extra}"
		>
			Log out
		</button>
	</form>
{/snippet}
