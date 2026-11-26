<!-- Client page: its forms (create / rename / delete) and client details (edit / delete). -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import ClientFields from '#lib/components/app/ClientFields.svelte';
	import StatusBadge from '#lib/components/app/StatusBadge.svelte';
	import ConfirmDelete from '#lib/components/ui/ConfirmDelete.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { btnPrimary, btnSecondary, cardClass } from '#lib/components/ui/styles.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const f = $derived(form as Record<string, any> | null);
	const errorsFor = (action: string, formId?: string) =>
		f?.action === action && (!formId || f.formId === formId) ? (f.errors ?? {}) : {};
	const host = $derived(data.client.websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''));
</script>

<svelte:head><title>{data.client.name} · Doorman</title></svelte:head>

<nav aria-label="Breadcrumb" class="text-sm text-stone-600">
	<a href="/app" class="inline-flex min-h-11 items-center hover:text-ink hover:underline">
		Clients
	</a>
	<span aria-hidden="true" class="mx-1">/</span>
	<span aria-current="page" class="text-ink">{data.client.name}</span>
</nav>

<header class="mt-2">
	<h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
		{data.client.name}
	</h1>
	<div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
		<a
			href={data.client.websiteUrl}
			target="_blank"
			rel="noopener noreferrer"
			class="text-ink-soft underline-offset-4 hover:underline"
		>
			{host}<span class="sr-only"> (opens in a new tab)</span>
		</a>
		<StatusBadge />
		<span class="text-sm text-ink-soft tabular-nums">
			{data.leadsThisMonth}
			{data.leadsThisMonth === 1 ? 'lead' : 'leads'} this month
		</span>
	</div>
</header>

<section aria-labelledby="forms-title" class="mt-10">
	<h2 id="forms-title" class="font-display text-2xl font-extrabold tracking-[-0.01em]">Forms</h2>
	<p class="mt-1 text-ink-soft">
		Each form gets its own link. Use one per contact form on the site.
	</p>

	{#if data.forms.length === 0}
		<p class="mt-5 rounded-xl border border-dashed border-stone-300 px-5 py-6 text-ink-soft">
			No forms yet. Name your first one, e.g. "Contact page", and you'll get the link to paste.
		</p>
	{:else}
		<ul class="mt-5 divide-y divide-line {cardClass}">
			{#each data.forms as item (item.id)}
				<li class="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
					<a
						href="/app/clients/{data.client.id}/forms/{item.id}"
						class="inline-flex min-h-11 min-w-0 flex-1 items-center font-medium underline-offset-4 hover:underline"
					>
						<span class="truncate">{item.name}</span>
					</a>
					<span class="text-sm text-ink-soft tabular-nums">
						{item.leadCount}
						{item.leadCount === 1 ? 'lead' : 'leads'}
					</span>
					<code class="font-mono text-xs text-stone-600">/f/{item.publicId}</code>
					<details class="w-full sm:w-auto">
						<summary
							class="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-medium text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden"
						>
							Rename or delete
						</summary>
						<div class="mt-2 grid gap-3 pb-2 sm:w-80">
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
										error={errorsFor('renameForm', item.id).name}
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
								The form link stops working and its leads are deleted. This can't be undone.
							</ConfirmDelete>
						</div>
					</details>
				</li>
			{/each}
		</ul>
	{/if}

	<form method="POST" action="?/createForm" use:enhance class="mt-5 flex flex-wrap items-end gap-3">
		<div class="w-full sm:w-80">
			<TextField
				id="new-form-name"
				name="name"
				label="New form"
				required
				maxlength={60}
				placeholder="Contact page"
				value={f?.action === 'createForm' ? f.name : ''}
				error={errorsFor('createForm').name}
			/>
		</div>
		<button type="submit" class={btnPrimary}>Create form</button>
	</form>
</section>

<section aria-labelledby="details-title" class="mt-14 {cardClass} p-6 sm:p-8">
	<h2 id="details-title" class="font-display text-xl font-extrabold tracking-[-0.01em]">
		Client details
	</h2>
	<form
		method="POST"
		action="?/update"
		use:enhance={() =>
			async ({ update }) =>
				update({ reset: false })}
		class="mt-5 grid gap-5"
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
		<ConfirmDelete action="?/delete" label="Delete client" confirmLabel="Delete {data.client.name}">
			This deletes {data.client.name}, all {data.forms.length} of its forms and every lead they've received.
			This can't be undone.
		</ConfirmDelete>
	</div>
</section>
