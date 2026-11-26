<!-- Client page: the client's private inbox link (create/replace, copy, revoke, status). Paid plans only. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmDelete from '#lib/components/ui/ConfirmDelete.svelte';
	import CopyButton from '#lib/components/ui/CopyButton.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { btnPrimary, cardClass, inputClass } from '#lib/components/ui/styles.ts';

	let {
		clientName,
		inbox,
		result
	}: {
		clientName: string;
		inbox: {
			allowed: boolean;
			upgradePlanName: string;
			link: {
				url: string;
				status: 'active' | 'expired' | 'revoked';
				hasPassword: boolean;
				expiresIst: string | null;
				lastOpened: { ago: string; ist: string } | null;
			} | null;
		};
		result: Record<string, any> | null;
	} = $props();

	const link = $derived(inbox.link);
	const active = $derived(link?.status === 'active');
	const errors = $derived<Record<string, string>>(
		result?.action === 'createInboxLink' ? (result.errors ?? {}) : {}
	);
	const statusLabel = { active: 'Active', expired: 'Expired', revoked: 'Revoked' };
</script>

<section aria-labelledby="inbox-title" class="mt-10">
	<h2 id="inbox-title" class="text-base font-semibold">Client inbox link</h2>
	<p class="mt-1 text-sm text-ink-soft">
		A private, read-only page where {clientName} can see their leads. No login needed.
	</p>

	<div class="mt-3 {cardClass}">
		{#if !inbox.allowed}
			<p class="px-5 py-5 text-sm">
				Inbox links are on the {inbox.upgradePlanName} plan and up.
				<a href="/app/billing" class="font-medium underline">See plans</a>
			</p>
		{:else}
			{#if link}
				<div class="grid gap-3 px-5 py-4">
					<p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
						<span
							class="rounded-full px-2 py-0.5 text-xs font-semibold {active
								? 'bg-emerald-50 text-emerald-800'
								: 'bg-stone-100 text-stone-700'}"
						>
							{statusLabel[link.status]}
						</span>
						<span>{link.hasPassword ? 'Password protected' : 'No password'}</span>
						<span>{link.expiresIst ? `Expires ${link.expiresIst}` : 'Never expires'}</span>
						<span title={link.lastOpened?.ist}>
							{link.lastOpened ? `Last opened ${link.lastOpened.ago}` : 'Not opened yet'}
						</span>
					</p>
					{#if active}
						<div class="flex min-w-0 flex-wrap items-center gap-2">
							<code
								class="min-w-0 flex-1 truncate rounded-lg bg-paper px-3 py-2.5 font-mono text-sm select-all"
							>
								{link.url}
							</code>
							<CopyButton text={link.url} label="Copy link" />
						</div>
						<ConfirmDelete
							action="?/revokeInboxLink"
							label="Revoke link"
							confirmLabel="Revoke link"
						>
							The link stops working straight away. You can create a new one any time.
						</ConfirmDelete>
					{/if}
					{#if result?.action === 'createInboxLink' && result.created}
						<p role="status" class="text-sm text-emerald-800">
							Link created. Copy it and send it to {clientName}.
						</p>
					{:else if result?.action === 'revokeInboxLink' && result.revoked}
						<p role="status" class="text-sm text-emerald-800">Link revoked.</p>
					{/if}
				</div>
			{/if}

			<details
				class="group border-t border-line first:border-t-0"
				open={!active || Object.keys(errors).length > 0 || undefined}
			>
				<summary
					class="flex min-h-12 cursor-pointer list-none items-center gap-2 px-5 text-sm font-medium text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden"
				>
					<svg
						viewBox="0 0 24 24"
						aria-hidden="true"
						class="size-4 fill-none stroke-current stroke-2 transition-transform group-open:rotate-45"
						stroke-linecap="round"
					>
						<path d="M12 5v14M5 12h14" />
					</svg>
					{active ? 'Replace with a new link' : 'Create a link'}
				</summary>
				<form
					method="POST"
					action="?/createInboxLink"
					use:enhance
					class="grid gap-4 border-t border-dashed border-line px-5 pt-4 pb-5 sm:grid-cols-2"
				>
					<TextField
						id="inbox-password"
						name="password"
						label="Password"
						optional
						autocomplete="off"
						spellcheck={false}
						maxlength={128}
						hint="Send it to the client separately, e.g. on WhatsApp."
						error={errors.password}
					/>
					<div>
						<label for="inbox-expiry" class="text-sm font-medium">Expires</label>
						<p class="mt-0.5 text-sm text-stone-600">The link stops working after this.</p>
						<select
							id="inbox-expiry"
							name="expiry"
							class="mt-1.5 {inputClass}"
							aria-invalid={errors.expiry ? 'true' : undefined}
						>
							<option value="never">Never</option>
							<option value="7">In 7 days</option>
							<option value="30">In 30 days</option>
							<option value="90">In 90 days</option>
						</select>
						{#if errors.expiry}<p class="mt-1.5 text-sm text-red-700">{errors.expiry}</p>{/if}
					</div>
					<div class="flex flex-wrap items-center gap-3 sm:col-span-2">
						<button type="submit" class={btnPrimary}>
							{active ? 'Create new link' : 'Create link'}
						</button>
						{#if active}<p class="text-sm text-ink-soft">The current link stops working.</p>{/if}
						{#if errors.form}<p class="text-sm text-red-700">{errors.form}</p>{/if}
					</div>
				</form>
			</details>
		{/if}
	</div>
</section>
