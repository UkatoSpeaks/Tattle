// Svelte action for <details> used as a pop-out: closes on Escape (focus back to its summary)
// and on a pointer press outside. Without JS it still opens and closes by clicking its summary.
export function dismissable(node: HTMLDetailsElement) {
	const onKey = (event: KeyboardEvent) => {
		if (event.key !== 'Escape' || !node.open) return;
		node.open = false;
		node.querySelector('summary')?.focus();
	};
	const onPointer = (event: PointerEvent) => {
		if (node.open && !node.contains(event.target as Node)) node.open = false;
	};
	document.addEventListener('keydown', onKey);
	document.addEventListener('pointerdown', onPointer);
	return {
		destroy() {
			document.removeEventListener('keydown', onKey);
			document.removeEventListener('pointerdown', onPointer);
		}
	};
}
