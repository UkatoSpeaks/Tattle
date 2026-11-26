<!-- Labelled text input with optional hint and an error tied to it via aria-describedby.
     `value` is rendered as defaultValue: hydration must never wipe what someone typed before the
     JS loaded (slow phones), which a live `value` binding does. -->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { inputClass } from './styles';

	let {
		id,
		label,
		error,
		hint,
		optional = false,
		value,
		...rest
	}: HTMLInputAttributes & {
		id: string;
		label: string;
		error?: string;
		hint?: string;
		optional?: boolean;
	} = $props();

	const describedBy = $derived(
		[error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(' ') ||
			undefined
	);
</script>

<div>
	<label for={id} class="text-sm font-medium">
		{label}{#if optional}{' '}<span class="font-normal text-stone-600">(optional)</span>{/if}
	</label>
	{#if hint}<p id="{id}-hint" class="mt-0.5 text-sm text-stone-600">{hint}</p>{/if}
	<input
		{id}
		{...rest}
		defaultValue={value}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={describedBy}
		class="mt-1.5 {inputClass}"
	/>
	{#if error}<p id="{id}-error" class="mt-1.5 text-sm text-red-700">{error}</p>{/if}
</div>
