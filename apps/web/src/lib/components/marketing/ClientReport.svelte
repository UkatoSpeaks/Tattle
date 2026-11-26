<!-- The monthly client report: the thing a freelancer actually sends with their invoice.
     Clearly labelled as an example with illustrative data. The plan toggle shows the Agency plan's
     badge-free version (works without JS too: the Freelancer version is the default). -->
<script lang="ts">
	let plan = $state<'freelancer' | 'agency'>('freelancer');

	// 31 days of December; one short outage on the 14th.
	const days = Array.from({ length: 31 }, (_, i) => i + 1);
	const outageDay = 14;

	const leads = [
		{ name: 'Priya Nair', topic: 'Quote for braces, Saturday slots?', date: '29 Dec' },
		{ name: 'Rahul Kulkarni', topic: 'Cleaning appointment for two', date: '27 Dec' },
		{ name: 'Ananya S.', topic: 'Do you accept insurance?', date: '24 Dec' }
	];
</script>

<section id="report" aria-labelledby="report-title" class="border-y border-line bg-paper-deep">
	<div
		class="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16"
	>
		<div class="lg:sticky lg:top-28 lg:self-start">
			<h2
				id="report-title"
				class="font-display text-[2.1rem] leading-[1.05] font-extrabold tracking-[-0.02em] text-balance sm:text-5xl"
			>
				The report that gets you paid, every month
			</h2>
			<p class="mt-4 text-lg leading-relaxed text-ink-soft">
				On the 1st, your client gets one page with your name on top: their site stayed up, here are
				the leads it brought in, and here's what renews soon. Send it with your invoice and the
				maintenance fee explains itself.
			</p>
			<ul class="mt-8 space-y-3 text-ink-soft">
				<li>
					<span class="font-medium text-ink">Your brand, not ours.</span> Your name and logo head every
					report.
				</li>
				<li>
					<span class="font-medium text-ink">A link or a PDF.</span> Whatever your client is used to.
				</li>
				<li>
					<span class="font-medium text-ink">Badge-free on Agency.</span> Free and Freelancer reports
					carry a small "via Doorman" line.
				</li>
			</ul>
		</div>

		<figure class="relative">
			<figcaption
				class="mb-3 inline-flex items-center gap-2 rounded-full border border-dashed border-stone-400 px-3 py-1 text-xs font-medium text-ink-soft"
			>
				Example report · illustrative data, not a real client
			</figcaption>

			<article
				aria-label="Example monthly report for Sharma Dental, December 2026"
				class="rounded-2xl border border-line bg-white p-6 shadow-[0_30px_60px_-30px_rgb(28_25_23/0.35)] sm:p-9"
			>
				<header class="flex items-start justify-between gap-4 border-b border-line pb-5">
					<div class="flex items-center gap-3">
						<span
							aria-hidden="true"
							class="grid size-10 place-items-center rounded-lg bg-ink font-display text-sm font-extrabold text-paper"
						>
							SM
						</span>
						<div>
							<p class="leading-tight font-semibold">Studio Mehta</p>
							<p class="text-sm text-stone-500">Website care</p>
						</div>
					</div>
					<p class="text-right text-sm text-stone-500">December 2026</p>
				</header>

				<h3
					class="mt-6 font-display text-2xl font-extrabold tracking-[-0.02em] text-balance sm:text-3xl"
				>
					Website report for Sharma Dental
				</h3>
				<p class="text-sm text-stone-500">sharmadental.in</p>

				<dl class="mt-6 grid grid-cols-3 gap-3 border-b border-line pb-6 sm:gap-4">
					<div>
						<dt class="text-[13px] text-stone-500 sm:text-sm">Uptime</dt>
						<dd class="mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
							99.98%
						</dd>
					</div>
					<div>
						<dt class="text-[13px] text-stone-500 sm:text-sm">New leads</dt>
						<dd class="mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">42</dd>
					</div>
					<div>
						<dt class="text-[13px] text-stone-500 sm:text-sm">Spam stopped</dt>
						<dd class="mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">118</dd>
					</div>
				</dl>

				<div class="mt-6">
					<p class="text-sm font-medium">Every day in December</p>
					<div class="mt-2 grid grid-cols-[repeat(31,minmax(0,1fr))] gap-[3px]" aria-hidden="true">
						{#each days as day (day)}
							<span class="h-7 rounded-[3px] {day === outageDay ? 'bg-bell' : 'bg-emerald-600/80'}"
							></span>
						{/each}
					</div>
					<p class="mt-2 text-sm text-ink-soft">
						Down for 9 minutes on 14 Dec (hosting restart). Back up automatically.
					</p>
				</div>

				<div class="mt-6">
					<p class="text-sm font-medium">Latest leads</p>
					<ul class="mt-2 divide-y divide-line text-sm">
						{#each leads as lead (lead.name)}
							<li class="flex justify-between gap-4 py-2.5">
								<span class="min-w-0">
									<span class="font-medium">{lead.name}</span>
									<span class="text-ink-soft">· {lead.topic}</span>
								</span>
								<span class="shrink-0 text-stone-500">{lead.date}</span>
							</li>
						{/each}
					</ul>
					<p class="mt-1 text-sm text-stone-500">+ 39 more in your lead inbox</p>
				</div>

				<div class="mt-6 rounded-xl bg-paper-deep px-4 py-3 text-sm">
					<p class="font-medium">Coming up</p>
					<p class="mt-1 text-ink-soft">
						Domain sharmadental.in renews in 63 days (4 Mar). SSL certificate renewed automatically
						on 3 Dec.
					</p>
				</div>

				<footer class="mt-6 flex items-center justify-between gap-4 text-sm text-stone-500">
					<span>Prepared by Studio Mehta</span>
					{#if plan === 'freelancer'}
						<span class="inline-flex items-center gap-1.5">
							<span aria-hidden="true" class="size-1.5 rounded-full bg-bell"></span>via Doorman
						</span>
					{/if}
				</footer>
			</article>
			<fieldset class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
				<legend class="float-left text-sm font-medium">Preview it on</legend>
				<div class="inline-grid grid-cols-2 rounded-lg border border-line bg-white p-1 text-sm">
					{#each [{ v: 'freelancer', l: 'Freelancer plan' }, { v: 'agency', l: 'Agency plan' }] as opt (opt.v)}
						<label class="relative">
							<input
								type="radio"
								name="report-plan"
								value={opt.v}
								bind:group={plan}
								class="peer absolute inset-0 cursor-pointer opacity-0"
							/>
							<span
								class="flex min-h-11 items-center justify-center rounded-md px-3.5 text-center font-medium text-ink-soft transition-colors peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2"
							>
								{opt.l}
							</span>
						</label>
					{/each}
				</div>
			</fieldset>
		</figure>
	</div>
</section>
