<!-- Client: activity summary, latest leads, forms (with stats + copyable links), inbox link, and collapsed details. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import ClientFields from '#lib/components/app/ClientFields.svelte';
	import InboxLinkPanel from '#lib/components/app/InboxLinkPanel.svelte';
	import ConfirmDelete from '#lib/components/ui/ConfirmDelete.svelte';
	import CopyButton from '#lib/components/ui/CopyButton.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { dismissable } from '#lib/dismissable.ts';
	import { btnPrimary, btnSecondary } from '#lib/components/ui/styles.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const f = $derived(form as Record<string, any> | null);
	const errorsFor = (action: string, formId?: string) =>
		f?.action === action && (!formId || f.formId === formId) ? (f.errors ?? {}) : {};
	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
	const base = $derived(`/app/clients/${data.client.id}`);
	const rowGrid = 'md:grid-cols-[minmax(0,1fr)_5rem_6rem_9rem_4.5rem]';

	let detailsPanel = $state<HTMLDetailsElement>();
	let newFormPanel = $state<HTMLDetailsElement>();
	function reveal(panel: HTMLDetailsElement | undefined, field: string) {
		return (event: MouseEvent) => {
			if (!panel) return;
			event.preventDefault();
			panel.open = true;
			panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
			panel.querySelector<HTMLInputElement>(`input[name=${field}]`)?.focus({ preventScroll: true });
		};
	}
</script>

<svelte:head><title>{data.client.name} · Doorman</title></svelte:head>

<nav aria-label="Breadcrumb" class="text-sm text-stone-600">
	<a href="/app" class="inline-flex min-h-11 items-center hover:text-ink hover:underline">
		Clients
	</a>
	<span aria-hidden="true" class="mx-1">/</span>
	<span aria-current="page" class="text-ink">{data.client.name}</span>
</nav>

<header class="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
	<div class="min-w-0">
		<h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] break-words">
			{data.client.name}
		</h1>
		<p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
			<a
				href={data.client.websiteUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-1.5 underline-offset-4 hover:text-ink hover:underline"
			>
				<span class="size-1.5 rounded-full bg-stone-300" title="Site monitoring isn't set up yet"
				></span>{data.host}<span class="sr-only"> (opens in a new tab)</span>
			</a>
			<span aria-hidden="true" class="hidden text-stone-300 sm:inline">·</span>
			<span>
				Lead emails go to <span class="text-ink">{data.client.contactEmail ?? 'you'}</span>
			</span>
		</p>
	</div>
	<a href="#client-details" onclick={reveal(detailsPanel, 'name')} class={btnSecondary}>
		Edit details
	</a>
</header>

<p class="mt-5 text-sm">
	{#if data.totals.lastLeadAgo}
		<span class="font-medium">
			{plural(data.totals.leadsThisMonth, 'lead')} this month
		</span>{#if data.totals.unread > 0}
			<span class="text-ink-soft">{' · '}</span><span class="font-medium text-bell-deep">
				{data.totals.unread} unread
			</span>{/if}<span class="text-ink-soft">{' · '}last lead {data.totals.lastLeadAgo}</span>
	{:else}
		<span class="text-ink-soft">No leads yet.</span>
	{/if}
</p>

{#if data.recent.length > 0}
	<section aria-labelledby="recent-title" class="mt-8">
		<h2 id="recent-title" class="text-base font-semibold">Latest leads</h2>
		<ul class="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
			{#each data.recent as lead (lead.id)}
				{@const unread = !lead.readAt && !lead.locked}
				<li
					class="relative flex flex-col gap-0.5 px-5 py-3 transition-colors focus-within:bg-paper hover:bg-paper sm:flex-row sm:items-baseline sm:gap-4"
				>
					<a
						href="{base}/forms/{lead.formId}/leads/{lead.id}"
						data-sveltekit-preload-data="off"
						class="flex min-w-0 flex-1 items-baseline gap-2 after:absolute after:inset-0 focus-visible:outline-none"
					>
						{#if unread}<span
								class="size-2 shrink-0 translate-y-[-1px] rounded-full bg-bell"
								aria-hidden="true"
							></span><span class="sr-only">Unread: </span>{/if}
						{#if lead.preview}
							<span class="shrink-0 {unread ? 'font-semibold' : 'font-medium'}">
								{lead.preview.title}
							</span>
							<span class="truncate text-sm text-ink-soft">{lead.preview.snippet}</span>
						{:else}
							<span class="shrink-0 font-medium whitespace-nowrap text-ink-soft">Locked lead</span>
							<span class="truncate text-sm text-stone-600">Over this month's limit</span>
						{/if}
					</a>
					<span class="flex shrink-0 gap-3 text-xs text-stone-600">
						<span>{lead.formName}</span>
						<span class="tabular-nums" title={lead.ist}>{lead.ago}</span>
					</span>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<section aria-labelledby="forms-title" class="mt-10">
	<div class="flex items-center justify-between gap-4">
		<h2 id="forms-title" class="text-base font-semibold">Forms</h2>
		{#if data.forms.length > 0}
			<a
				href="#new-form"
				onclick={reveal(newFormPanel, 'name')}
				class="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
			>
				<svg
					viewBox="0 0 24 24"
					aria-hidden="true"
					class="size-4 fill-none stroke-current stroke-2"
					stroke-linecap="round"
				>
					<path d="M12 5v14M5 12h14" />
				</svg>
				New form
			</a>
		{/if}
	</div>

	<!-- No overflow-hidden here: the per-row Edit panel must not be clipped. -->
	<div class="mt-3 rounded-2xl border border-line bg-white">
		{#if data.forms.length === 0}
			<p class="px-5 py-5 text-sm text-ink-soft">
				No forms yet. A form gives you one link to paste into the site's contact form, e.g. "Contact
				page".
			</p>
		{:else}
			<div
				aria-hidden="true"
				class="hidden {rowGrid} gap-4 rounded-t-2xl border-b border-line bg-paper/60 px-5 py-2.5 text-xs font-medium text-stone-600 md:grid"
			>
				<span>Form</span>
				<span class="text-right">Leads</span>
				<span>Unread</span>
				<span>Last lead</span>
				<span></span>
			</div>
			<ul class="divide-y divide-line">
				{#each data.forms as item (item.id)}
					{@const renameErrors = errorsFor('renameForm', item.id)}
					<li
						class="relative grid gap-x-4 gap-y-1 px-5 py-3 transition-colors focus-within:bg-paper hover:bg-paper {rowGrid} md:items-center"
					>
						<div class="min-w-0">
							<a
								href="{base}/forms/{item.id}"
								class="font-semibold after:absolute after:inset-0 focus-visible:outline-none"
							>
								{item.name}
							</a>
							<p class="flex min-w-0 items-center gap-1 text-xs text-stone-600">
								<code class="truncate font-mono">/f/{item.publicId}</code>
								<CopyButton compact text="{data.formLinkBase}{item.publicId}" label="Copy link" />
							</p>
						</div>
						<span class="hidden text-right text-sm font-medium tabular-nums md:block">
							{item.leads}<span class="sr-only"> leads</span>
						</span>
						<span class="hidden md:block">
							{#if item.unread > 0}<span
									class="rounded-full bg-bell-soft px-2 py-0.5 text-xs font-semibold text-bell-deep tabular-nums"
								>
									{item.unread} new
								</span>{:else}<span class="text-stone-400" aria-label="none">—</span>{/if}
						</span>
						<span class="hidden text-sm text-ink-soft md:block" title={item.lastLead?.ist}>
							{item.lastLead?.ago ?? 'No leads yet'}
						</span>
						<p class="text-sm text-ink-soft md:hidden">
							{plural(item.leads, 'lead')}{#if item.unread > 0}
								{' · '}<span class="font-medium text-bell-deep">
									{item.unread} new
								</span>{/if}{' · '}{item.lastLead ? item.lastLead.ago : 'no leads yet'}
						</p>
						<details
							use:dismissable
							class="relative z-10 md:justify-self-end"
							open={Object.keys(renameErrors).length > 0 || undefined}
						>
							<summary
								class="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-medium text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden"
							>
								Edit<span class="sr-only"> (rename or delete {item.name})</span>
							</summary>
							<div
								class="mt-2 grid w-[min(20rem,calc(100vw-4rem))] gap-3 rounded-xl border border-line bg-white p-4 shadow-[0_12px_32px_-16px_rgb(28_25_23/0.35)] md:absolute md:right-0 md:mt-1"
							>
								<form method="POST" action="?/renameForm" use:enhance class="flex items-end gap-2">
									<input type="hidden" name="formId" value={item.id} />
									<div class="flex-1">
										<TextField
											id="rename-{item.id}"
											name="name"
											label="Form name"
											required
											maxlength={60}
											value={item.name}
											error={renameErrors.name}
										/>
									</div>
									<button type="submit" class={btnSecondary}>Save</button>
								</form>
								<ConfirmDelete
									action="?/deleteForm"
									fields={{ formId: item.id }}
									label="Delete form"
									confirmLabel="Delete “{item.name}”"
								>
									The link stops working and its {plural(item.leads, 'lead')} are deleted. This can't
									be undone.
								</ConfirmDelete>
							</div>
						</details>
					</li>
				{/each}
			</ul>
		{/if}

		<details
			bind:this={newFormPanel}
			id="new-form"
			class="group border-t border-line first:border-t-0"
			open={data.forms.length === 0 || f?.action === 'createForm' || undefined}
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
				Create a form
			</summary>
			<form
				method="POST"
				action="?/createForm"
				use:enhance
				class="flex flex-wrap items-end gap-3 border-t border-dashed border-line px-5 pt-4 pb-5"
			>
				<div class="w-full sm:w-80">
					<TextField
						id="new-form-name"
						name="name"
						label="Form name"
						required
						maxlength={60}
						placeholder="Contact page"
						value={f?.action === 'createForm' ? f.name : ''}
						error={errorsFor('createForm').name}
					/>
				</div>
				<button type="submit" class={btnPrimary}>Create form</button>
			</form>
		</details>
	</div>
</section>

<InboxLinkPanel clientName={data.client.name} inbox={data.inbox} result={f} />

<details
	bind:this={detailsPanel}
	id="client-details"
	class="group mt-10 rounded-2xl border border-line bg-white"
	open={f?.action === 'update' || undefined}
>
	<summary
		class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 [&::-webkit-details-marker]:hidden"
	>
		<span>
			<span class="font-semibold">Client details</span>
			<span class="ml-2 hidden text-sm text-ink-soft sm:inline">
				Name, website and where lead emails go
			</span>
		</span>
		<svg
			viewBox="0 0 24 24"
			aria-hidden="true"
			class="size-4 shrink-0 fill-none stroke-ink-soft stroke-2 transition-transform group-open:rotate-180"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	</summary>
	<div class="border-t border-line px-5 pt-5 pb-6">
		<form
			method="POST"
			action="?/update"
			use:enhance={() =>
				async ({ update }) =>
					update({ reset: false })}
			class="grid gap-5"
		>
			<ClientFields
				prefix="edit-client"
				values={f?.action === 'update' && f.values ? f.values : data.client}
				errors={errorsFor('update')}
			/>
			<div class="flex items-center gap-4">
				<button type="submit" class={btnSecondary}>Save changes</button>
				{#if f?.action === 'update' && f.saved}<p role="status" class="text-sm text-emerald-800">
						Saved.
					</p>{/if}
			</div>
		</form>
		<div class="mt-8 border-t border-line pt-5">
			<ConfirmDelete
				action="?/delete"
				label="Delete client"
				confirmLabel="Delete {data.client.name}"
			>
				This deletes {data.client.name}, all {plural(data.forms.length, 'form')} and every lead they've
				received. This can't be undone.
			</ConfirmDelete>
		</div>
	</div>
</details>
