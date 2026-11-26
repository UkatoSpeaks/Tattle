<!-- Billing placeholder: current plan and what each plan includes. Razorpay comes later. -->
<script lang="ts">
	import { PLANS, PLAN_IDS } from '@doorman/shared';
	import { cardClass } from '#lib/components/ui/styles.ts';

	let { data } = $props();
	const num = (n: number) => (Number.isFinite(n) ? n.toLocaleString('en-IN') : 'Unlimited');
</script>

<svelte:head><title>Billing · Doorman</title></svelte:head>

<h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Billing</h1>
<p class="mt-1 text-ink-soft">
	You're on the <span class="font-medium text-ink">{data.user.planName}</span> plan. Paid plans and UPI
	Autopay open soon.
</p>

<ul class="mt-8 grid gap-4 md:grid-cols-3">
	{#each PLAN_IDS as id (id)}
		{@const plan = PLANS[id]}
		<li class="{cardClass} p-5 {data.user.plan === id ? 'border-ink' : ''}">
			<div class="flex items-baseline justify-between gap-2">
				<h2 class="font-display text-xl font-extrabold">{plan.name}</h2>
				{#if data.user.plan === id}<span
						class="rounded-full bg-bell-soft px-2.5 py-0.5 text-xs font-medium text-bell-deep"
					>
						Current
					</span>{/if}
			</div>
			<p class="mt-2 font-display text-3xl font-extrabold">
				₹{plan.priceInr}<span class="text-base font-medium text-ink-soft">/month</span>
			</p>
			<dl class="mt-4 space-y-1.5 text-sm">
				<div class="flex justify-between gap-3">
					<dt class="text-ink-soft">Client sites</dt>
					<dd class="font-medium tabular-nums">{num(plan.clients)}</dd>
				</div>
				<div class="flex justify-between gap-3">
					<dt class="text-ink-soft">Leads a month</dt>
					<dd class="font-medium tabular-nums">{num(plan.submissionsPerMonth)}</dd>
				</div>
				<div class="flex justify-between gap-3">
					<dt class="text-ink-soft">Client inbox links</dt>
					<dd class="font-medium">{plan.inboxLinks ? 'Yes' : 'No'}</dd>
				</div>
				<div class="flex justify-between gap-3">
					<dt class="text-ink-soft">Monthly reports</dt>
					<dd class="font-medium">
						{plan.reports ? (plan.reportBadge ? 'Yes' : 'Yes, no badge') : 'No'}
					</dd>
				</div>
			</dl>
		</li>
	{/each}
</ul>
