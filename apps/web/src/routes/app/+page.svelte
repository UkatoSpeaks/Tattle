<!-- Clients overview: cards, empty state, add-client form with plan limit. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import ClientFields from '#lib/components/app/ClientFields.svelte';
	import StatusBadge from '#lib/components/app/StatusBadge.svelte';
	import { btnPrimary, cardClass } from '#lib/components/ui/styles.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const empty = $derived(data.clients.length === 0);
	const limitReached = $derived(!data.allowance.allowed || Boolean(form && 'limitReached' in form));
	const hostOf = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
	let pending = $state(false);
</script>

<svelte:head><title>Clients · Doorman</title></svelte:head>

<div class="flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Clients</h1>
		<p class="mt-1 text-ink-soft">
			{data.allowance.used} of {data.allowance.limit ?? 'unlimited'} client {data.allowance
				.limit === 1
				? 'site'
				: 'sites'} on the {data.allowance.planName} plan
		</p>
	</div>
</div>

{#if empty}
	<section aria-labelledby="first-title" class="mt-8 {cardClass} p-6 sm:p-8">
		<h2 id="first-title" class="font-display text-2xl font-extrabold tracking-[-0.02em]">
			Add your first client
		</h2>
		<p class="mt-2 max-w-xl text-ink-soft">
			A client is one business you build sites for, like a clinic or a shop. Add one, then create a
			form for their website and paste one link into it. Leads start arriving straight away.
		</p>
		{@render createForm()}
	</section>
{:else}
	<ul class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
		{#each data.clients as client (client.id)}
			<li
				class="{cardClass} relative p-5 transition-colors focus-within:border-ink hover:border-stone-400"
			>
				<h2 class="font-display text-xl font-extrabold tracking-[-0.01em]">
					<a
						href="/app/clients/{client.id}"
						class="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
					>
						{client.name}
					</a>
				</h2>
				<p class="mt-0.5 truncate text-sm text-ink-soft">{hostOf(client.websiteUrl)}</p>
				<div class="mt-4 flex items-center justify-between gap-3 text-sm">
					<StatusBadge />
					<span class="text-stone-600 tabular-nums">
						{client.formCount}
						{client.formCount === 1 ? 'form' : 'forms'}
					</span>
				</div>
			</li>
		{/each}
	</ul>

	<section aria-labelledby="add-title" class="mt-10 {cardClass} p-6 sm:p-8">
		<h2 id="add-title" class="font-display text-xl font-extrabold tracking-[-0.01em]">
			Add a client
		</h2>
		{@render createForm()}
	</section>
{/if}

{#snippet createForm()}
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
						: 'unlimited'} client sites for ₹{data.nextPlan.priceInr}/month. Upgrades open soon;
					<a href="/app/billing" class="font-medium text-ink underline">see plans</a>.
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
			<ClientFields
				prefix="new-client"
				values={form && 'values' in form ? form.values : {}}
				errors={form && 'errors' in form ? form.errors : {}}
			/>
			<div>
				<button type="submit" disabled={pending} class={btnPrimary}>
					{pending ? 'Adding…' : 'Add client'}
				</button>
			</div>
		</form>
	{/if}
{/snippet}
