<!-- Waitlist signup: step 1 is email only; step 2 (on success) asks optional questions once.
     Plain POST forms (work without JS), enhanced when JS is on. Rendered twice on the page;
     `placement` makes sure each copy only shows its own result. -->
<script lang="ts">
	import { PUBLIC_BASE_URL } from '$app/env/public';
	import { enhance } from '$app/forms';
	import { CONTACT_EMAIL } from '#lib/config.ts';
	import {
		CHARGES_OPTIONS,
		HONEYPOT_FIELD,
		SITES_OPTIONS,
		type WaitlistResult
	} from '#lib/waitlist.ts';

	let {
		placement,
		form,
		source,
		submitLabel = 'Join the waitlist'
	}: {
		placement: string;
		form: WaitlistResult | null | undefined;
		source: string | null;
		submitLabel?: string;
	} = $props();

	const mine = $derived(form?.placement === placement ? form : null);
	const success = $derived(mine?.ok ? mine : null);
	const failed = $derived(mine && !mine.ok ? mine : null);

	let pending = $state(false);
	let resultEl = $state<HTMLElement>();
	let alertEl = $state<HTMLElement>();
	// Move focus to whatever just appeared: the result on success, the error box on failure.
	$effect(() => {
		if (failed?.message) alertEl?.focus();
	});
	$effect(() => {
		if (success) resultEl?.focus();
	});

	const shareText =
		'I just joined the Doorman waitlist. It catches contact-form leads and watches client sites, for Indian freelancers.';
	const shareUrl = (ref: string) => `${PUBLIC_BASE_URL}/?ref=${ref}`;
	const whatsappHref = $derived(
		`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl('whatsapp')}`)}`
	);
	const xHref = $derived(
		`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl('x'))}`
	);

	const id = (field: string) => `${placement}-${field}`;
	const submitting = () => {
		pending = true;
		return async ({ update }: { update: (o?: { reset?: boolean }) => Promise<void> }) => {
			await update({ reset: false });
			pending = false;
		};
	};
	const buttonClass =
		'rounded-lg bg-bell px-5 py-3 text-base font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)] transition-[background-color,transform] hover:bg-amber-400 active:translate-y-px disabled:cursor-wait disabled:opacity-70';
	const shareClass =
		'inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors';
</script>

{#if success}
	<div class="rounded-2xl border border-line bg-white p-5 sm:p-7">
		<p
			bind:this={resultEl}
			tabindex="-1"
			role="status"
			class="font-display text-2xl font-semibold tracking-tight focus:outline-none sm:text-3xl"
		>
			{#if success.existing}
				You're already on the list, at #{success.position}.
			{:else}
				You're #{success.position} on the waitlist.
			{/if}
		</p>
		<p class="mt-2 text-ink-soft">
			No payment now. We'll email you before your batch opens; invites go out in signup order.
			{#if success.position <= 50}
				You're in the first 50: 50% off for life (terms to be confirmed).
			{/if}
		</p>

		{#if success.id && !success.detailsSaved}
			{#if success.detailsError}
				<p role="alert" class="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-900">
					{success.detailsError}
				</p>
			{/if}
			<form
				method="POST"
				action="?/details"
				use:enhance={submitting}
				class="mt-6 grid gap-4 border-t border-dashed border-line pt-5"
			>
				<p class="font-medium">
					Two quick questions <span class="font-normal text-ink-soft">(optional)</span>
				</p>
				<input type="hidden" name="placement" value={placement} />
				<input type="hidden" name="position" value={success.position} />
				<input type="hidden" name="id" value={success.id} />
				{@render honeypot()}
				<div>
					<label for={id('name')} class="text-sm font-medium">Your name</label>
					<input
						id={id('name')}
						name="name"
						type="text"
						autocomplete="name"
						maxlength="80"
						class="mt-1.5 block w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-base hover:border-stone-400 focus:border-ink focus-visible:ring-2 focus-visible:ring-ink/15 focus-visible:outline-none"
					/>
				</div>
				{@render choice('sites_managed', 'How many client sites do you look after?', SITES_OPTIONS)}
				{@render choice(
					'charges_maintenance',
					'Do you charge clients a monthly maintenance fee?',
					CHARGES_OPTIONS
				)}
				<div>
					<button
						type="submit"
						disabled={pending}
						class="rounded-lg border border-ink px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-60"
					>
						{pending ? 'Saving…' : 'Save answers'}
					</button>
				</div>
			</form>
		{:else if success.detailsSaved}
			<p class="mt-4 text-sm text-ink-soft">Thanks, that helps us build the right thing.</p>
		{/if}

		<div class="mt-6 border-t border-dashed border-line pt-5">
			<p class="text-sm font-medium">Know a freelancer who'd want this?</p>
			<div class="mt-3 flex flex-wrap gap-2">
				<a
					href={whatsappHref}
					target="_blank"
					rel="noopener noreferrer"
					class="{shareClass} bg-ink text-paper hover:bg-stone-700"
				>
					<svg
						viewBox="0 0 24 24"
						aria-hidden="true"
						class="size-4 fill-none stroke-current stroke-2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
					</svg>
					Share on WhatsApp<span class="sr-only"> (opens in a new tab)</span>
				</a>
				<a
					href={xHref}
					target="_blank"
					rel="noopener noreferrer"
					class="{shareClass} border border-line bg-white hover:border-stone-400"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 fill-current">
						<path
							d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
						/>
					</svg>
					Share on X<span class="sr-only"> (opens in a new tab)</span>
				</a>
			</div>
		</div>
	</div>
{:else}
	<form method="POST" action="?/join" use:enhance={submitting}>
		<input type="hidden" name="placement" value={placement} />
		<input type="hidden" name="source" value={failed?.source || source || ''} />
		{@render honeypot()}

		{#if failed?.message}
			<div
				bind:this={alertEl}
				tabindex="-1"
				role="alert"
				class="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm focus:outline-none"
			>
				<p class="font-medium text-red-900">{failed.message}</p>
				<p class="mt-1 text-red-800">
					Email: <a href="mailto:{CONTACT_EMAIL}" class="font-medium underline">{CONTACT_EMAIL}</a>
				</p>
			</div>
		{/if}

		<label for={id('email')} class="text-sm font-medium">Your email</label>
		<div class="mt-1.5 flex flex-col gap-2 sm:flex-row">
			<input
				id={id('email')}
				name="email"
				type="email"
				inputmode="email"
				autocomplete="email"
				required
				maxlength="254"
				placeholder="you@studio.in"
				defaultValue={failed?.email ?? ''}
				aria-invalid={failed?.emailError ? 'true' : undefined}
				aria-describedby={failed?.emailError ? id('email-error') : undefined}
				class="block min-w-0 flex-1 rounded-lg border border-line bg-white px-3.5 py-3 text-base text-ink transition-colors placeholder:text-stone-500 hover:border-stone-400 focus:border-ink focus-visible:ring-2 focus-visible:ring-ink/15 focus-visible:outline-none aria-[invalid=true]:border-red-700"
			/>
			<button type="submit" disabled={pending} class={buttonClass}>
				{pending ? 'Joining…' : submitLabel}
			</button>
		</div>
		{#if failed?.emailError}
			<p id={id('email-error')} class="mt-1.5 text-sm text-red-700">{failed.emailError}</p>
		{/if}
		<p class="mt-3 text-sm leading-relaxed text-ink-soft">
			No payment now. We'll only email you about Doorman's launch. Ask us to delete your data
			anytime. <a href="/privacy" class="font-medium text-ink underline">Privacy</a>
		</p>
	</form>
{/if}

{#snippet honeypot()}
	<div aria-hidden="true" class="absolute -left-[9999px] h-px w-px overflow-hidden">
		<label for={id(`hp-${success ? 'd' : 'j'}`)}>Leave this field empty</label>
		<input
			id={id(`hp-${success ? 'd' : 'j'}`)}
			type="text"
			name={HONEYPOT_FIELD}
			tabindex="-1"
			autocomplete="off"
		/>
	</div>
{/snippet}

{#snippet choice(name: string, legend: string, options: { value: string; label: string }[])}
	<fieldset>
		<legend class="text-sm font-medium">{legend}</legend>
		<div class="mt-2 grid grid-cols-3 gap-2">
			{#each options as option (option.value)}
				<label class="relative">
					<input
						type="radio"
						{name}
						value={option.value}
						class="peer absolute inset-0 cursor-pointer opacity-0"
					/>
					<span
						class="block rounded-lg border border-line bg-white px-2 py-2.5 text-center text-sm font-medium transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-hover:border-stone-400 peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white"
					>
						{option.label}
					</span>
				</label>
			{/each}
		</div>
	</fieldset>
{/snippet}
