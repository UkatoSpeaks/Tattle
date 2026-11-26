<!-- Copies text to the clipboard; announces success. Without JS the button is hidden and the
     text next to it stays selectable. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { btnSecondary } from './styles';

	let {
		text,
		label = 'Copy',
		compact = false
	}: { text: string; label?: string; compact?: boolean } = $props();
	// Compact: a small inline control for list rows (still a 44px touch target via padding).
	const compactClass =
		'relative z-10 -my-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-xs font-medium text-ink-soft transition-colors hover:text-ink';
	let mounted = $state(false);
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	onMount(() => {
		mounted = true;
		return () => clearTimeout(timer);
	});

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 2000);
		} catch {
			copied = false;
		}
	}
</script>

{#if mounted}
	<button type="button" onclick={copy} class="{compact ? compactClass : btnSecondary} shrink-0">
		<svg
			viewBox="0 0 24 24"
			aria-hidden="true"
			class="{compact ? 'size-3.5' : 'size-4'} fill-none stroke-current stroke-2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			{#if copied}<path d="M20 6 9 17l-5-5" />{:else}<rect
					x="9"
					y="9"
					width="13"
					height="13"
					rx="2"
				/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />{/if}
		</svg>
		<span aria-live="polite">{copied ? 'Copied' : label}</span>
	</button>
{/if}
