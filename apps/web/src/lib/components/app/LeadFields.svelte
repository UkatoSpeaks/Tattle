<!-- A lead's fields as a list, with emails/phones as tap targets. Used by the dashboard and the client inbox. -->
<script lang="ts">
	import { cardClass } from '#lib/components/ui/styles.ts';

	let {
		fields,
		referrer = null
	}: { fields: { key: string; value: string }[]; referrer?: string | null } = $props();
	const isUrl = (s: string) => /^https?:\/\/\S+$/i.test(s);
	const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
	const isPhone = (s: string) => /^\+?[\d\s()-]{7,20}$/.test(s);
</script>

<dl class="divide-y divide-line {cardClass}">
	{#each fields as field, i (i)}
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
	{#if referrer}
		<div class="grid gap-1 px-5 py-3.5 sm:grid-cols-[12rem_1fr] sm:gap-4">
			<dt class="text-sm font-medium text-ink-soft">Sent from page</dt>
			<dd class="break-all">
				{#if isUrl(referrer)}<a
						href={referrer}
						target="_blank"
						rel="noopener noreferrer nofollow"
						class="underline"
					>
						{referrer}
					</a>{:else}{referrer}{/if}
			</dd>
		</div>
	{/if}
</dl>
