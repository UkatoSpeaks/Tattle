<!-- "47 / 100 leads this month": amber above 80%, red at/over the limit (new leads are then locked). -->
<script lang="ts">
	let {
		used,
		limit,
		compact = false
	}: { used: number; limit: number | null; compact?: boolean } = $props();
	const ratio = $derived(limit ? used / limit : 0);
	const level = $derived(ratio >= 1 ? 'over' : ratio > 0.8 ? 'warn' : 'ok');
	const fmt = (n: number) => n.toLocaleString('en-IN');
	const bar = { ok: 'bg-emerald-600', warn: 'bg-bell', over: 'bg-red-600' };
</script>

{#if compact}
	<a
		href="/app/billing"
		class="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-xs font-medium tabular-nums {level ===
		'over'
			? 'text-red-800'
			: level === 'warn'
				? 'text-bell-deep'
				: 'text-ink-soft'}"
		aria-label="{fmt(used)} of {limit ? fmt(limit) : 'unlimited'} leads used this month"
	>
		<span aria-hidden="true" class="size-2 rounded-full {bar[level]}"></span>{fmt(used)}/{limit
			? fmt(limit)
			: '∞'}
	</a>
{:else}
	<div>
		<p class="flex justify-between gap-2 text-sm">
			<span class="whitespace-nowrap text-ink-soft">Leads this month</span>
			<span
				class="font-medium whitespace-nowrap tabular-nums {level === 'over'
					? 'text-red-800'
					: level === 'warn'
						? 'text-bell-deep'
						: ''}"
			>
				{fmt(used)} / {limit ? fmt(limit) : '∞'}
			</span>
		</p>
		{#if limit}
			<div
				class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line"
				role="progressbar"
				aria-label="Leads used this month"
				aria-valuemin={0}
				aria-valuemax={limit}
				aria-valuenow={Math.min(used, limit)}
				aria-valuetext="{fmt(used)} of {fmt(limit)}"
			>
				<div
					class="h-full rounded-full {bar[level]}"
					style="width: {Math.min(100, ratio * 100)}%"
				></div>
			</div>
		{/if}
		{#if level === 'over'}
			<p class="mt-1.5 text-xs text-red-800">
				Limit reached: new leads are saved but locked. <a href="/app/billing" class="underline">
					Upgrade
				</a>
			</p>
		{:else if level === 'warn'}
			<p class="mt-1.5 text-xs text-bell-deep">Nearly at your limit.</p>
		{/if}
	</div>
{/if}
