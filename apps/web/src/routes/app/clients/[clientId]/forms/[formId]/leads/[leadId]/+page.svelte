<!-- Lead detail: every field, time in IST, the page it came from; move between Leads/Spam; delete. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmDelete from '#lib/components/ui/ConfirmDelete.svelte';
	import { btnSecondary, cardClass } from '#lib/components/ui/styles.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const lead = $derived(data.lead);
	const formHref = $derived(`/app/clients/${data.client.id}/forms/${data.form.id}`);
	const isUrl = (s: string) => /^https?:\/\/\S+$/i.test(s);
	const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
	const isPhone = (s: string) => /^\+?[\d\s()-]{7,20}$/.test(s);
</script>

<svelte:head><title>Lead · {data.form.name} · Doorman</title></svelte:head>

<nav aria-label="Breadcrumb" class="flex flex-wrap text-sm text-stone-600">
	<a href="/app" class="inline-flex min-h-11 items-center hover:text-ink hover:underline">
		Clients
	</a>
	<span aria-hidden="true" class="mx-1 self-center">/</span>
	<a
		href="/app/clients/{data.client.id}"
		class="inline-flex min-h-11 items-center hover:text-ink hover:underline"
	>
		{data.client.name}
	</a>
	<span aria-hidden="true" class="mx-1 self-center">/</span>
	<a
		href="{formHref}{lead.isSpam ? '?tab=spam' : ''}"
		class="inline-flex min-h-11 items-center hover:text-ink hover:underline"
	>
		{data.form.name}
	</a>
</nav>

<div class="mt-2 flex flex-wrap items-baseline justify-between gap-3">
	<h1 class="font-display text-3xl font-extrabold tracking-[-0.02em]">
		{lead.isSpam ? 'Spam' : 'Lead'}
	</h1>
	<p class="text-sm text-stone-600 tabular-nums">Received {lead.receivedIst}</p>
</div>

{#if form?.moved}
	<p role="status" class="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
		Moved to {form.moved === 'spam' ? 'Spam' : 'Leads'}.
		<a href="{formHref}{form.moved === 'spam' ? '?tab=spam' : ''}" class="font-medium underline">
			Open {form.moved === 'spam' ? 'Spam' : 'Leads'}
		</a>
	</p>
{/if}

{#if lead.alert}
	<p
		class="mt-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm {lead.alert.sent
			? 'border-line bg-white'
			: 'border-bell/40 bg-bell-soft'}"
	>
		<svg
			viewBox="0 0 24 24"
			aria-hidden="true"
			class="mt-0.5 size-4 shrink-0 fill-none stroke-current stroke-2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" />
		</svg>
		{#if lead.alert.sent}
			<span>
				Email alert sent to <span class="font-medium">{lead.alert.to}</span> · {lead.alert.atIst}
			</span>
		{:else}
			<span>{lead.alert.error}</span>
		{/if}
	</p>
{/if}

{#if lead.isSpam && lead.spamReason}
	<p class="mt-4 rounded-lg border border-line bg-white px-4 py-3 text-sm">
		<span class="font-medium">Why it's in Spam:</span>
		<span class="text-ink-soft">{lead.spamReason}</span>
	</p>
{/if}

{#if lead.locked || !lead.fields}
	<section class="mt-6 rounded-2xl border border-bell/40 bg-bell-soft p-6">
		<h2 class="font-display text-xl font-extrabold">This lead is locked</h2>
		<p class="mt-2 text-ink-soft">
			It arrived after you reached this month's lead limit. It's saved and safe; upgrade to see who
			it's from and what they said.
		</p>
		<a href="/app/billing" class="mt-4 inline-flex min-h-11 items-center font-semibold underline">
			See plans
		</a>
	</section>
{:else}
	<dl class="mt-6 divide-y divide-line {cardClass}">
		{#each lead.fields as field, i (i)}
			<div class="grid gap-1 px-5 py-3.5 sm:grid-cols-[12rem_1fr] sm:gap-4">
				<dt class="text-sm font-medium break-words text-ink-soft">{field.key}</dt>
				<dd class="break-words whitespace-pre-wrap">
					{#if isEmail(field.value)}<a href="mailto:{field.value}" class="underline">
							{field.value}
						</a>
					{:else if isPhone(field.value)}<a
							href="tel:{field.value.replace(/[^\d+]/g, '')}"
							class="underline"
						>
							{field.value}
						</a>
					{:else}{field.value || '—'}{/if}
				</dd>
			</div>
		{/each}
		{#if lead.referrer}
			<div class="grid gap-1 px-5 py-3.5 sm:grid-cols-[12rem_1fr] sm:gap-4">
				<dt class="text-sm font-medium text-ink-soft">Sent from page</dt>
				<dd class="break-all">
					{#if isUrl(lead.referrer)}<a
							href={lead.referrer}
							target="_blank"
							rel="noopener noreferrer nofollow"
							class="underline"
						>
							{lead.referrer}
						</a>{:else}{lead.referrer}{/if}
				</dd>
			</div>
		{/if}
	</dl>
{/if}

<div class="mt-6 flex flex-wrap items-start gap-3">
	{#if lead.isSpam}
		<form method="POST" action="?/notSpam" use:enhance>
			<button class={btnSecondary}>Not spam</button>
		</form>
	{:else}
		<form method="POST" action="?/spam" use:enhance>
			<button class={btnSecondary}>Mark as spam</button>
		</form>
	{/if}
	<div class="ml-auto">
		<ConfirmDelete action="?/delete" label="Delete lead" confirmLabel="Delete this lead">
			This removes it for good.
		</ConfirmDelete>
	</div>
</div>
