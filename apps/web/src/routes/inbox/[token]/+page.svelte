<!-- PUBLIC client inbox: password gate, or the client's leads (newest first, 25 per page). -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import InboxShell from '#lib/components/inbox/InboxShell.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { btnDark, cardClass } from '#lib/components/ui/styles.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const home = $derived(`/inbox/${page.params.token}`);
	let submitting = $state(false);
</script>

<svelte:head>
	<title>{data.gate ? 'Leads' : `${data.clientName} · Leads`}</title>
</svelte:head>

<InboxShell brand={data.brand}>
	{#if data.gate}
		<div class="mx-auto max-w-sm pt-6">
			<h1 class="font-display text-2xl font-extrabold tracking-[-0.01em]">Enter the password</h1>
			<p class="mt-2 text-ink-soft">
				This page is private. Use the password {data.brand.name ?? 'your web developer'} gave you.
			</p>
			<form
				method="POST"
				action="?/unlock"
				class="mt-6 grid gap-4"
				use:enhance={() => {
					submitting = true;
					return async ({ update }) => {
						await update();
						submitting = false;
					};
				}}
			>
				<TextField
					id="inbox-password"
					name="password"
					type="password"
					label="Password"
					autocomplete="current-password"
					required
					maxlength={128}
					error={form?.error}
				/>
				<button type="submit" class={btnDark} disabled={submitting}>
					{submitting ? 'Checking…' : 'Open'}
				</button>
			</form>
		</div>
	{:else}
		<h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] break-words">
			{data.clientName}
		</h1>
		<p class="mt-1 text-sm text-ink-soft">
			{data.total === 1 ? '1 lead' : `${data.total} leads`} from your website · read-only
		</p>

		{#if data.leads.length === 0}
			<p class="mt-6 {cardClass} px-5 py-6 text-ink-soft">
				{data.page > 1
					? 'Nothing on this page.'
					: 'No leads yet. New enquiries from your website will show up here.'}
			</p>
		{:else}
			<ul class="mt-6 divide-y divide-line overflow-hidden {cardClass}">
				{#each data.leads as lead (lead.id)}
					<li class="hover:bg-paper">
						<a
							href="{home}/{lead.id}"
							class="flex min-h-11 flex-col gap-1 px-4 py-3.5 focus-visible:outline-offset-[-2px]"
						>
							<span class="flex items-baseline justify-between gap-3">
								<span class="truncate font-semibold">{lead.preview.title}</span>
								<span class="shrink-0 text-xs text-stone-600 tabular-nums">{lead.receivedIst}</span>
							</span>
							{#if lead.preview.snippet}
								<span class="line-clamp-2 text-sm text-ink-soft">{lead.preview.snippet}</span>
							{/if}
						</a>
					</li>
				{/each}
			</ul>
		{/if}

		{#if data.pageCount > 1}
			<nav aria-label="Pages" class="mt-4 flex items-center justify-between text-sm">
				{#if data.page > 1}<a
						href="{home}?page={data.page - 1}"
						class="inline-flex min-h-11 items-center font-medium hover:underline"
					>
						← Newer
					</a>{:else}<span></span>{/if}
				<span class="text-stone-600">Page {data.page} of {data.pageCount}</span>
				{#if data.page < data.pageCount}<a
						href="{home}?page={data.page + 1}"
						class="inline-flex min-h-11 items-center font-medium hover:underline"
					>
						Older →
					</a>{:else}<span></span>{/if}
			</nav>
		{/if}
	{/if}
</InboxShell>
