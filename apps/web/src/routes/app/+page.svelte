<!-- Clients: a working list (activity first), with "Add client" tucked into the end of the list. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import ClientFields from '#lib/components/app/ClientFields.svelte';
	import { btnPrimary } from '#lib/components/ui/styles.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const f = $derived(form as Record<string, any> | null);
	const empty = $derived(data.clients.length === 0);
	const limitReached = $derived(!data.allowance.allowed || Boolean(f?.limitReached));
	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

	let addPanel = $state<HTMLDetailsElement>();
	let pending = $state(false);
	function openAdd(event: MouseEvent) {
		if (!addPanel) return;
		event.preventDefault();
		addPanel.open = true;
		addPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
		addPanel.querySelector<HTMLInputElement>('input[name=name]')?.focus({ preventScroll: true });
	}
</script>

<svelte:head><title>Clients · Doorman</title></svelte:head>

<header class="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
	<div>
		<h1 class="font-display text-3xl font-extrabold tracking-[-0.02em]">Clients</h1>
		{#if !empty}
			<p class="mt-1 text-sm text-ink-soft">
				{plural(data.clients.length, 'client')} · {plural(data.totals.leadsThisMonth, 'lead')} this month{#if data.totals.unread > 0}
					{' · '}<span class="font-medium text-bell-deep">{data.totals.unread} unread</span>{/if}
			</p>
		{/if}
	</div>
	{#if !empty && !limitReached}
		<a href="#add-client" onclick={openAdd} class={btnPrimary}>
			<svg
				viewBox="0 0 24 24"
				aria-hidden="true"
				class="size-4 fill-none stroke-current stroke-[2.5]"
				stroke-linecap="round"
			>
				<path d="M12 5v14M5 12h14" />
			</svg>
			Add client
		</a>
	{/if}
</header>

{#if empty}
	<section
		aria-labelledby="first-title"
		class="mt-8 max-w-2xl rounded-2xl border border-line bg-white p-6 sm:p-8"
	>
		<h2 id="first-title" class="text-lg font-semibold">Add your first client</h2>
		<ol class="mt-3 space-y-1 text-sm text-ink-soft">
			<li><span class="font-medium text-ink">1.</span> Add the business you built the site for.</li>
			<li><span class="font-medium text-ink">2.</span> Create a form and copy its link.</li>
			<li>
				<span class="font-medium text-ink">3.</span> Paste it into the site's contact form. Leads arrive
				here and by email.
			</li>
		</ol>
		{@render addForm()}
	</section>
{:else}
	<div class="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
		<div
			aria-hidden="true"
			class="hidden grid-cols-[minmax(0,1fr)_8rem_6rem_9rem_4.5rem] gap-4 border-b border-line bg-paper/60 px-5 py-2.5 text-xs font-medium text-stone-600 md:grid"
		>
			<span>Client</span>
			<span class="text-right">This month</span>
			<span>Unread</span>
			<span>Last lead</span>
			<span class="text-right">Forms</span>
		</div>
		<ul class="divide-y divide-line">
			{#each data.clients as client (client.id)}
				<li
					class="relative grid gap-x-4 gap-y-1 px-5 py-3.5 transition-colors focus-within:bg-paper hover:bg-paper md:grid-cols-[minmax(0,1fr)_8rem_6rem_9rem_4.5rem] md:items-center"
				>
					<div class="min-w-0">
						<a
							href="/app/clients/{client.id}"
							class="font-semibold after:absolute after:inset-0 focus-visible:outline-none"
						>
							{client.name}
						</a>
						<p class="flex min-w-0 items-center gap-1.5 text-sm text-ink-soft">
							<span
								class="size-1.5 shrink-0 rounded-full bg-stone-300"
								title="Site monitoring isn't set up yet"
							></span>
							<span class="truncate">{client.host}</span>
						</p>
					</div>
					<!-- Wide screens: columns. Phones: one summary line. -->
					<span class="hidden text-right text-sm font-medium tabular-nums md:block">
						{client.leadsThisMonth}<span class="sr-only"> leads this month</span>
					</span>
					<span class="hidden md:block">
						{#if client.unread > 0}<span
								class="rounded-full bg-bell-soft px-2 py-0.5 text-xs font-semibold text-bell-deep tabular-nums"
							>
								{client.unread} new
							</span>{:else}<span class="text-stone-400" aria-label="none">—</span>{/if}
					</span>
					<span class="hidden text-sm text-ink-soft md:block" title={client.lastLead?.ist}>
						{client.lastLead?.ago ?? 'No leads yet'}
					</span>
					<span class="hidden text-right text-sm text-ink-soft tabular-nums md:block">
						{client.formCount}<span class="sr-only"> forms</span>
					</span>
					<p class="text-sm text-ink-soft md:hidden">
						{plural(client.leadsThisMonth, 'lead')} this month{#if client.unread > 0}
							{' · '}<span class="font-medium text-bell-deep">{client.unread} new</span>{/if}
						{' · '}{client.lastLead ? client.lastLead.ago : 'no leads yet'}
					</p>
				</li>
			{/each}
		</ul>

		<details
			bind:this={addPanel}
			id="add-client"
			class="group border-t border-line"
			open={Boolean(f?.errors) || undefined}
		>
			<summary
				class="flex min-h-12 cursor-pointer list-none items-center gap-2 px-5 text-sm font-medium text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden"
			>
				<svg
					viewBox="0 0 24 24"
					aria-hidden="true"
					class="size-4 fill-none stroke-current stroke-2 transition-transform group-open:rotate-45"
					stroke-linecap="round"
				>
					<path d="M12 5v14M5 12h14" />
				</svg>
				{limitReached ? 'Add client' : 'Add a client'}
			</summary>
			<div class="border-t border-dashed border-line px-5 pt-1 pb-6">{@render addForm()}</div>
		</details>
	</div>
	<p class="mt-3 text-sm text-stone-600">
		{data.allowance.used} of {data.allowance.limit ?? 'unlimited'} client {data.allowance.limit ===
		1
			? 'site'
			: 'sites'} on the {data.allowance.planName} plan
	</p>
{/if}

{#snippet addForm()}
	{#if limitReached}
		<div role="status" class="mt-5 rounded-xl border border-bell/40 bg-bell-soft px-4 py-3 text-sm">
			<p class="font-medium">
				You've used all {data.allowance.limit} client {data.allowance.limit === 1
					? 'site'
					: 'sites'} on the {data.allowance.planName} plan.
			</p>
			{#if data.nextPlan}
				<p class="mt-1 text-ink-soft">
					The {data.nextPlan.name} plan covers {Number.isFinite(data.nextPlan.clients)
						? data.nextPlan.clients
						: 'unlimited'} client sites for ₹{data.nextPlan.priceInr}/month.
					<a href="/app/billing" class="font-medium text-ink underline">See plans</a>
				</p>
			{/if}
		</div>
	{:else}
		<form
			method="POST"
			action="?/create"
			class="mt-5 grid gap-5"
			use:enhance={() => {
				pending = true;
				return async ({ update }) => {
					await update({ reset: false });
					pending = false;
				};
			}}
		>
			<ClientFields prefix="new-client" values={f?.values ?? {}} errors={f?.errors ?? {}} />
			<div>
				<button type="submit" disabled={pending} class={btnPrimary}>
					{pending ? 'Adding…' : 'Add client'}
				</button>
			</div>
		</form>
	{/if}
{/snippet}
