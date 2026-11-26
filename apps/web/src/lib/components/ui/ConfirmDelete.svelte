<!-- Two-step delete without JS: open the disclosure, then confirm. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { enhance } from '$app/forms';
	import { btnDanger } from './styles';

	let {
		action,
		label,
		confirmLabel,
		children,
		fields = {}
	}: {
		action: string;
		label: string;
		confirmLabel: string;
		children: Snippet;
		fields?: Record<string, string>;
	} = $props();
</script>

<details class="group">
	<summary
		class="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-medium text-red-800 underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden"
	>
		{label}
	</summary>
	<div class="mt-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm">
		<p class="text-red-900">{@render children()}</p>
		<form method="POST" {action} use:enhance class="mt-3">
			{#each Object.entries(fields) as [name, value] (name)}
				<input type="hidden" {name} {value} />
			{/each}
			<button type="submit" class={btnDanger}>{confirmLabel}</button>
		</form>
	</div>
</details>
