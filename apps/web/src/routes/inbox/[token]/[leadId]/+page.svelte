<!-- PUBLIC read-only lead detail. -->
<script lang="ts">
	import { page } from '$app/state';
	import LeadFields from '#lib/components/app/LeadFields.svelte';
	import InboxShell from '#lib/components/inbox/InboxShell.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Lead · {data.clientName}</title></svelte:head>

<InboxShell brand={data.brand}>
	<a
		href="/inbox/{page.params.token}"
		class="-ml-1 inline-flex min-h-11 items-center gap-1 px-1 text-sm text-stone-600 hover:text-ink hover:underline"
	>
		← All leads
	</a>
	<div class="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
		<h1 class="font-display text-2xl font-extrabold tracking-[-0.01em]">Lead</h1>
		<p class="text-sm text-stone-600 tabular-nums">Received {data.lead.receivedIst}</p>
	</div>
	<div class="mt-4"><LeadFields fields={data.lead.fields} /></div>
</InboxShell>
