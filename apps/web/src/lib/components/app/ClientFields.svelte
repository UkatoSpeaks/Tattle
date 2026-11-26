<!-- Name / website / contact email fields, shared by the create and edit forms. -->
<script lang="ts">
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		prefix,
		values = {},
		errors = {}
	}: {
		prefix: string;
		values?: { name?: string; websiteUrl?: string; contactEmail?: string | null };
		errors?: Record<string, string>;
	} = $props();
</script>

<div class="grid gap-4 sm:grid-cols-2">
	<TextField
		id="{prefix}-name"
		name="name"
		label="Client name"
		required
		maxlength={80}
		placeholder="Sharma Dental"
		value={values.name ?? ''}
		error={errors.name}
	/>
	<TextField
		id="{prefix}-website"
		name="websiteUrl"
		label="Website"
		required
		inputmode="url"
		placeholder="sharmadental.in"
		value={values.websiteUrl ?? ''}
		error={errors.websiteUrl}
	/>
	<div class="sm:col-span-2">
		<TextField
			id="{prefix}-contact"
			name="contactEmail"
			type="email"
			optional
			label="Client's email"
			hint="Where this client's lead emails go. Leave empty to get them yourself."
			placeholder="frontdesk@sharmadental.in"
			value={values.contactEmail ?? ''}
			error={errors.contactEmail}
		/>
	</div>
</div>
