<!-- The "New lead" push notification. Used inside the phone mock and on its own in the mobile hero. -->
<script lang="ts">
	let { class: className = '' }: { class?: string } = $props();
</script>

<div
	class="rounded-2xl bg-white/95 p-3 text-ink motion-safe:animate-[notif-in_0.7s_0.4s_cubic-bezier(0.2,0.7,0.2,1)_both] {className}"
>
	<div class="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-stone-500">
		<span aria-hidden="true" class="grid size-4 place-items-center rounded-[5px] bg-bell">
			<span class="size-1.5 rounded-full bg-ink"></span>
		</span>
		DOORMAN <span class="ml-auto font-normal tracking-normal">now</span>
	</div>
	<p class="mt-1.5 text-[13px] leading-snug font-semibold">New lead — Sharma Dental</p>
	<p class="text-[13px] leading-snug text-stone-600">Priya wants a quote</p>
</div>
