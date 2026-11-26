<!-- Shown to the client's website visitor after they send a form. Neutral: it's the client's moment, not ours. -->
<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Message sent</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="grid min-h-dvh place-items-center px-5 py-16">
	<div class="w-full max-w-md text-center">
		<span
			aria-hidden="true"
			class="mx-auto grid size-14 place-items-center rounded-full bg-bell-soft"
		>
			<svg
				viewBox="0 0 24 24"
				class="size-7 fill-none stroke-bell-deep stroke-[2.5]"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M20 6 9 17l-5-5" />
			</svg>
		</span>
		<h1 class="mt-6 font-display text-3xl font-extrabold tracking-[-0.02em]">
			Thanks, your message was sent
		</h1>
		<p class="mt-3 text-ink-soft">The team will get back to you soon.</p>
		{#if data.back}
			<a
				href={data.back.href}
				class="mt-8 inline-flex min-h-11 items-center rounded-lg border border-line bg-white px-5 font-semibold hover:border-stone-400"
			>
				Back to {data.back.host}
			</a>
		{/if}
		<p class="mt-12 text-xs text-stone-500">
			Form handled by <a href="/" class="underline">Doorman</a>
		</p>
	</div>
</main>
