<!-- Settings: brand name + logo used on client reports. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { btnSecondary, cardClass } from '#lib/components/ui/styles.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const f = $derived(form as Record<string, any> | null);
	const errors = $derived<Record<string, string>>(f?.errors ?? {});
</script>

<svelte:head><title>Settings · Doorman</title></svelte:head>

<h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Settings</h1>

<section aria-labelledby="brand-title" class="mt-8 max-w-2xl {cardClass} p-6 sm:p-8">
	<h2 id="brand-title" class="font-display text-xl font-extrabold tracking-[-0.01em]">
		Your brand
	</h2>
	<p class="mt-1 text-ink-soft">Shown at the top of every monthly report you send to clients.</p>
	<form
		method="POST"
		action="?/brand"
		use:enhance={() =>
			async ({ update }) =>
				update({ reset: false })}
		class="mt-5 grid gap-5"
	>
		<TextField
			id="brand-name"
			name="brandName"
			label="Brand name"
			optional
			maxlength={60}
			placeholder="Studio Mehta"
			value={f?.values?.brandName ?? data.brand.brandName ?? ''}
			error={errors.brandName}
		/>
		<TextField
			id="brand-logo"
			name="brandLogoUrl"
			label="Logo URL"
			optional
			inputmode="url"
			hint="An https:// link to a square PNG or SVG. Upload support is coming later."
			placeholder="https://studiomehta.in/logo.png"
			value={f?.values?.brandLogoUrl ?? data.brand.brandLogoUrl ?? ''}
			error={errors.brandLogoUrl}
		/>
		<div class="flex items-center gap-4">
			<button type="submit" class={btnSecondary}>Save brand</button>
			{#if f?.saved}<p role="status" class="text-sm text-emerald-800">Saved.</p>{/if}
		</div>
	</form>
</section>

<section aria-labelledby="account-title" class="mt-8 max-w-2xl">
	<h2 id="account-title" class="font-medium">Account</h2>
	<p class="mt-1 text-ink-soft">
		Signed in as <span class="font-medium text-ink">{data.brand.email}</span>.
	</p>
</section>
