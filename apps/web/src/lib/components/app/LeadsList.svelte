<!-- A form's leads: Leads / Spam tabs, unread highlight, locked rows, pagination, CSV export. -->
<script lang="ts">
	import { cardClass } from '#lib/components/ui/styles.ts';

	type Item = {
		id: string;
		createdAtIst: string;
		readAt: Date | null;
		locked: boolean;
		spamReason: string | null;
		preview: { title: string; snippet: string } | null;
	};
	let {
		base,
		tab,
		page,
		pageCount,
		items,
		counts,
		csv
	}: {
		base: string;
		tab: 'leads' | 'spam';
		page: number;
		pageCount: number;
		items: Item[];
		counts: { leads: number; spam: number; unread: number };
		csv: { allowed: boolean; nextPlanName: string | null };
	} = $props();

	const tabHref = (t: string) => (t === 'leads' ? base : `${base}?tab=spam`);
	const pageHref = (p: number) => `${base}?${tab === 'spam' ? 'tab=spam&' : ''}page=${p}`;
</script>

<section aria-labelledby="leads-title" class="mt-8">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<h2 id="leads-title" class="font-display text-2xl font-extrabold tracking-[-0.01em]">
			Leads {#if counts.unread > 0}<span
					class="ml-1 rounded-full bg-bell px-2 py-0.5 align-middle font-sans text-xs font-semibold text-ink"
				>
					{counts.unread} new
				</span>{/if}
		</h2>
		{#if csv.allowed}
			<a
				href="{base}/leads.csv"
				download
				class="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
			>
				<svg
					viewBox="0 0 24 24"
					aria-hidden="true"
					class="size-4 fill-none stroke-current stroke-2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
				</svg>
				Export CSV
			</a>
		{:else}
			<p class="text-sm text-stone-600">
				CSV export is on the {csv.nextPlanName ?? 'paid'} plan.
				<a href="/app/billing" class="font-medium text-ink underline">See plans</a>
			</p>
		{/if}
	</div>

	<nav aria-label="Lead folders" class="mt-4 flex gap-1 border-b border-line">
		{#each [{ id: 'leads', label: 'Leads', n: counts.leads }, { id: 'spam', label: 'Spam', n: counts.spam }] as t (t.id)}
			<a
				href={tabHref(t.id)}
				aria-current={tab === t.id ? 'page' : undefined}
				class="-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-medium text-ink-soft hover:text-ink aria-[current=page]:border-bell aria-[current=page]:text-ink"
			>
				{t.label}
				<span class="rounded-full bg-paper-deep px-1.5 text-xs text-ink-soft tabular-nums">
					{t.n}
				</span>
			</a>
		{/each}
	</nav>

	{#if items.length === 0}
		<div class="mt-4 rounded-xl border border-dashed border-stone-300 px-5 py-8 text-center">
			{#if tab === 'leads'}
				<p class="font-medium">No leads yet</p>
				<p class="mt-1 text-sm text-ink-soft">
					Once the form is live on the site, new leads show up here.
				</p>
			{:else}
				<p class="font-medium">No spam</p>
				<p class="mt-1 text-sm text-ink-soft">
					Anything Doorman blocks lands here, so you can check nothing real was caught.
				</p>
			{/if}
		</div>
	{:else}
		<ul class="mt-4 divide-y divide-line {cardClass} overflow-hidden">
			{#each items as item (item.id)}
				{@const unread = !item.readAt && !item.locked && tab === 'leads'}
				<li class="relative {unread ? 'bg-bell-soft/40' : ''} hover:bg-paper">
					<!-- No preload: the lead page's load marks it read, and preloading runs on hover. -->
					<a
						href="{base}/leads/{item.id}"
						data-sveltekit-preload-data="off"
						class="flex min-h-11 flex-col gap-0.5 px-4 py-3 focus-visible:outline-offset-[-2px] sm:flex-row sm:items-baseline sm:gap-4"
					>
						<span class="flex min-w-0 flex-1 items-baseline gap-2">
							{#if unread}<span
									class="size-2 shrink-0 translate-y-[-1px] rounded-full bg-bell"
									aria-hidden="true"
								></span><span class="sr-only">Unread: </span>{/if}
							{#if item.locked}
								<span class="shrink-0 font-medium whitespace-nowrap text-ink-soft">
									Locked lead
								</span>
								<span class="truncate text-sm text-stone-600">
									Over this month's limit. Upgrade to see it.
								</span>
							{:else}
								<span class="{unread ? 'font-semibold' : 'font-medium'} shrink-0">
									{item.preview?.title}
								</span>
								<span class="truncate text-sm text-ink-soft">{item.preview?.snippet}</span>
							{/if}
						</span>
						<span class="shrink-0 text-xs text-stone-600 tabular-nums">
							{#if tab === 'spam' && item.spamReason}<span class="mr-2">
									{item.spamReason}
								</span>{/if}{item.createdAtIst}
						</span>
					</a>
				</li>
			{/each}
		</ul>
		{#if pageCount > 1}
			<nav aria-label="Pages" class="mt-4 flex items-center justify-between text-sm">
				{#if page > 1}<a
						href={pageHref(page - 1)}
						class="inline-flex min-h-11 items-center font-medium hover:underline"
					>
						← Newer
					</a>{:else}<span></span>{/if}
				<span class="text-stone-600">Page {page} of {pageCount}</span>
				{#if page < pageCount}<a
						href={pageHref(page + 1)}
						class="inline-flex min-h-11 items-center font-medium hover:underline"
					>
						Older →
					</a>{:else}<span></span>{/if}
			</nav>
		{/if}
	{/if}
</section>
