<!-- Site status dot. Monitoring isn't built yet, so 'unknown' reads "Not monitored yet". -->
<script lang="ts">
	import type { SiteStatus } from '@doorman/shared';

	let { status = 'unknown' }: { status?: SiteStatus } = $props();
	const look = {
		up: { dot: 'bg-emerald-600', text: 'Up' },
		down: { dot: 'bg-red-600', text: 'Down' },
		unknown: { dot: 'bg-stone-400', text: 'Not monitored yet' }
	} as const;
</script>

<span class="inline-flex items-center gap-1.5 text-sm text-stone-600">
	<span aria-hidden="true" class="size-2 rounded-full {look[status].dot}"></span>{look[status].text}
</span>
