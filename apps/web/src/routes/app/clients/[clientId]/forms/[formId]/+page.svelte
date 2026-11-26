<!-- Form detail: the link to paste, framework snippets, settings, leads (next task). -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { onMount } from 'svelte';
	import LeadsList from '#lib/components/app/LeadsList.svelte';
	import CopyButton from '#lib/components/ui/CopyButton.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { btnSecondary, cardClass, inputClass } from '#lib/components/ui/styles.ts';
	import { buildSnippets, timingScript, type SnippetId } from '#lib/snippets.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const f = $derived(form as Record<string, any> | null);
	const errors = $derived<Record<string, string>>(f?.errors ?? {});
	const snippets = $derived(buildSnippets(data.formUrl));

	// Tabs enhance a plain stacked list: without JS every snippet is visible.
	let mounted = $state(false);
	let active = $state<SnippetId>('html');
	onMount(() => (mounted = true));
	function onTabKey(event: KeyboardEvent, index: number) {
		const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
		if (!delta) return;
		event.preventDefault();
		const next = snippets[(index + delta + snippets.length) % snippets.length]!;
		active = next.id;
		document.getElementById(`tab-${next.id}`)?.focus();
	}

	// bind:value (not plain content): server-rendered AND Svelte keeps text typed before hydration.
	// svelte-ignore state_referenced_locally
	let domainsText = $state(data.form.allowedDomains.join('\n'));
	const checked = (key: 'notifyEmail' | 'notifyPush') =>
		f?.values ? f.values[key] === 'on' : data.form[key];
</script>

<svelte:head><title>{data.form.name} · {data.client.name} · Doorman</title></svelte:head>

<nav aria-label="Breadcrumb" class="flex flex-wrap text-sm text-stone-600">
	<a href="/app" class="inline-flex min-h-11 items-center hover:text-ink hover:underline">
		Clients
	</a>
	<span aria-hidden="true" class="mx-1 self-center">/</span>
	<a
		href="/app/clients/{data.client.id}"
		class="inline-flex min-h-11 items-center hover:text-ink hover:underline"
	>
		{data.client.name}
	</a>
	<span aria-hidden="true" class="mx-1 self-center">/</span>
	<span aria-current="page" class="self-center text-ink">{data.form.name}</span>
</nav>

<h1 class="mt-2 font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
	{data.form.name}
</h1>

<LeadsList base="/app/clients/{data.client.id}/forms/{data.form.id}" {...data.leads} />

<section aria-labelledby="link-title" class="mt-12 {cardClass} p-5 sm:p-6">
	<h2 id="link-title" class="font-medium">Form link</h2>
	<p class="mt-0.5 text-sm text-ink-soft">
		Set this as the form's <code class="font-mono">action</code> on {data.client.name}'s site.
	</p>
	<div class="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
		<code
			class="min-w-0 flex-1 overflow-x-auto rounded-lg border border-line bg-paper px-3.5 py-3 font-mono text-sm whitespace-nowrap select-all"
		>
			{data.formUrl}
		</code>
		<CopyButton text={data.formUrl} label="Copy link" />
	</div>
</section>

<section aria-labelledby="snippets-title" class="mt-10">
	<h2 id="snippets-title" class="font-display text-2xl font-extrabold tracking-[-0.01em]">
		Paste-ready code
	</h2>
	<p class="mt-1 text-ink-soft">
		Each snippet includes a hidden <code class="font-mono text-sm">_gotcha</code> field. Bots fill it
		in; people never see it.
	</p>

	{#if mounted}
		<div
			role="tablist"
			aria-label="Platform"
			class="mt-5 flex gap-1 overflow-x-auto border-b border-line"
		>
			{#each snippets as s, i (s.id)}
				<button
					id="tab-{s.id}"
					type="button"
					role="tab"
					aria-selected={active === s.id}
					aria-controls="panel-{s.id}"
					tabindex={active === s.id ? 0 : -1}
					onclick={() => (active = s.id)}
					onkeydown={(e) => onTabKey(e, i)}
					class="-mb-px inline-flex min-h-11 shrink-0 items-center border-b-2 border-transparent px-3 text-sm font-medium text-ink-soft hover:text-ink aria-selected:border-bell aria-selected:text-ink"
				>
					{s.label}
				</button>
			{/each}
		</div>
	{/if}

	{#each snippets as s (s.id)}
		<div
			id="panel-{s.id}"
			role={mounted ? 'tabpanel' : undefined}
			aria-labelledby={mounted ? `tab-${s.id}` : undefined}
			hidden={mounted && active !== s.id}
			class="mt-4"
		>
			{#if !mounted}<h3 class="font-medium">{s.label}</h3>{/if}
			<div class="flex flex-wrap items-start justify-between gap-3">
				<p class="max-w-2xl text-sm text-ink-soft">{s.note}</p>
				<CopyButton text={s.code} label="Copy code" />
			</div>
			<pre
				class="mt-3 max-h-[28rem] overflow-auto rounded-xl bg-ink p-4 font-mono text-[13px] leading-relaxed text-paper/90"><code
					>{s.code}</code
				></pre>
		</div>
	{/each}
	<details class="mt-6 rounded-xl border border-line bg-white px-5 py-3">
		<summary class="inline-flex min-h-11 cursor-pointer items-center font-medium">
			Optional: catch bots that send instantly
		</summary>
		<p class="mt-1 max-w-2xl text-sm text-ink-soft">
			Paste this just before <code class="font-mono">&lt;/body&gt;</code> on pages with a plain HTML form.
			Forms sent less than 2 seconds after the page loads go to Spam. Forms work fine without it.
		</p>
		<div class="mt-3 flex justify-end"><CopyButton text={timingScript} label="Copy script" /></div>
		<pre
			class="mt-3 mb-2 max-h-72 overflow-auto rounded-xl bg-ink p-4 font-mono text-[13px] leading-relaxed text-paper/90"><code
				>{timingScript}</code
			></pre>
	</details>
</section>

<section aria-labelledby="settings-title" class="mt-12 {cardClass} p-6 sm:p-8">
	<h2 id="settings-title" class="font-display text-xl font-extrabold tracking-[-0.01em]">
		Settings
	</h2>
	<form
		method="POST"
		action="?/settings"
		use:enhance={() =>
			async ({ update }) =>
				update({ reset: false })}
		class="mt-5 grid gap-6"
	>
		<div>
			<label for="allowed-domains" class="text-sm font-medium">
				Allowed domains <span class="font-normal text-stone-600">(optional)</span>
			</label>
			<p id="allowed-domains-hint" class="mt-0.5 text-sm text-stone-600">
				One per line, e.g. sharmadental.in. Submissions from other sites are rejected. Leave empty
				to accept any.
			</p>
			<textarea
				id="allowed-domains"
				name="allowedDomains"
				rows="3"
				aria-describedby="allowed-domains-hint{errors.allowedDomains
					? ' allowed-domains-error'
					: ''}"
				aria-invalid={errors.allowedDomains ? 'true' : undefined}
				bind:value={domainsText}
				class="mt-1.5 font-mono text-sm {inputClass}"></textarea>
			{#if errors.allowedDomains}<p id="allowed-domains-error" class="mt-1.5 text-sm text-red-700">
					{errors.allowedDomains}
				</p>{/if}
		</div>

		<TextField
			id="redirect-url"
			name="redirectUrl"
			label="After sending, go to"
			optional
			inputmode="url"
			hint="A thank-you page on the client's site. Leave empty to use Doorman's thank-you page."
			placeholder="https://sharmadental.in/thank-you"
			value={f?.values?.redirectUrl ?? data.form.redirectUrl ?? ''}
			error={errors.redirectUrl}
		/>

		<fieldset>
			<legend class="text-sm font-medium">When a lead arrives</legend>
			<label class="mt-2 flex min-h-11 items-center gap-3">
				<input
					type="checkbox"
					name="notifyEmail"
					defaultChecked={checked('notifyEmail')}
					class="size-5 shrink-0 accent-bell"
				/>
				<span>
					Email {data.client.contactEmail ? data.client.contactEmail : 'me'}
					{#if !data.client.contactEmail}<span class="text-sm text-stone-600">
							(add the client's email on the <a
								href="/app/clients/{data.client.id}"
								class="underline"
							>
								client page
							</a> to email them instead)
						</span>{/if}
				</span>
			</label>
			<label class="flex min-h-11 items-center gap-3">
				<input
					type="checkbox"
					name="notifyPush"
					defaultChecked={checked('notifyPush')}
					class="size-5 shrink-0 accent-bell"
				/>
				<span>Send a push notification to my phone</span>
			</label>
		</fieldset>

		<div class="flex items-center gap-4">
			<button type="submit" class={btnSecondary}>Save settings</button>
			{#if f?.saved}<p role="status" class="text-sm text-emerald-800">Saved.</p>{/if}
		</div>
	</form>
</section>
