<!-- Login page, in the landing page's visual language. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import Wordmark from '#lib/components/marketing/Wordmark.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { btnPrimary, btnSecondary } from '#lib/components/ui/styles.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let pending = $state(false);
	const sent = $derived(form && 'sent' in form && form.sent ? form : null);
	let sentHeading = $state<HTMLElement>();
	$effect(() => {
		if (sent) sentHeading?.focus();
	});
</script>

<svelte:head><title>Log in · Doorman</title><meta name="robots" content="noindex" /></svelte:head>

<main class="grid min-h-dvh place-items-center px-5 py-12">
	<div class="w-full max-w-sm">
		<a href="/" class="inline-flex min-h-11 items-center" aria-label="Doorman home"><Wordmark /></a>

		{#if sent}
			<div class="mt-8">
				<h1
					bind:this={sentHeading}
					tabindex="-1"
					class="font-display text-3xl font-extrabold tracking-[-0.02em] focus:outline-none"
				>
					Check your inbox
				</h1>
				<p class="mt-3 text-ink-soft">
					We sent a sign-in link to <span class="font-medium text-ink">{sent.email}</span>. It works
					once and expires in 15 minutes.
				</p>
				<p class="mt-6 text-sm text-stone-600">
					No email after a minute? Check spam, or
					<a
						href="/login?next={encodeURIComponent(data.next)}"
						class="font-medium text-ink underline"
					>
						try again
					</a>.
				</p>
			</div>
		{:else}
			<h1 class="mt-8 font-display text-3xl font-extrabold tracking-[-0.02em]">
				Log in to Doorman
			</h1>
			<p class="mt-2 text-ink-soft">New here? The same steps create your account.</p>

			{#if data.linkError}
				<p
					role="alert"
					class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
				>
					That sign-in link has expired or was already used. Ask for a new one below.
				</p>
			{/if}
			{#if form && 'error' in form && form.error && !('email' in form)}
				<p
					role="alert"
					class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
				>
					{form.error}
				</p>
			{/if}

			{#if data.googleEnabled}
				<form method="POST" action="?/google" class="mt-8">
					<input type="hidden" name="next" value={data.next} />
					<button type="submit" class="{btnSecondary} w-full">
						<svg viewBox="0 0 24 24" aria-hidden="true" class="size-4">
							<path
								fill="#4285F4"
								d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
							/>
							<path
								fill="#34A853"
								d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
							/>
							<path
								fill="#FBBC05"
								d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z"
							/>
							<path
								fill="#EA4335"
								d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.9 10.9 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
							/>
						</svg>
						Continue with Google
					</button>
				</form>
				<p
					class="my-6 flex items-center gap-3 text-xs text-stone-600 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line"
				>
					or
				</p>
			{/if}

			<form
				method="POST"
				action="?/magic"
				class={data.googleEnabled ? '' : 'mt-8'}
				use:enhance={() => {
					pending = true;
					return async ({ update }) => {
						await update({ reset: false });
						pending = false;
					};
				}}
			>
				<input type="hidden" name="next" value={data.next} />
				<TextField
					id="login-email"
					name="email"
					type="email"
					inputmode="email"
					autocomplete="email"
					required
					label="Email"
					placeholder="you@studio.in"
					value={form && 'email' in form ? form.email : ''}
					error={form && 'email' in form && 'error' in form ? form.error : undefined}
				/>
				<button type="submit" disabled={pending} class="{btnPrimary} mt-4 w-full">
					{pending ? 'Sending link…' : 'Email me a sign-in link'}
				</button>
			</form>
			<p class="mt-6 text-sm text-stone-600">
				By continuing you agree to the <a href="/terms" class="underline">terms</a> and
				<a href="/privacy" class="underline">privacy policy</a>.
			</p>
		{/if}
	</div>
</main>
