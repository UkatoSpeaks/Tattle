// Svelte action: fade/slide an element in when it scrolls into view.
// Content stays visible without JS or with reduced motion (the .reveal styles are motion-gated in app.css).
export function reveal(node: HTMLElement, delayMs = 0) {
	if (!('IntersectionObserver' in window)) return;
	node.style.setProperty('--reveal-delay', `${delayMs}ms`);
	node.classList.add('reveal');
	const io = new IntersectionObserver(
		([entry]) => {
			if (entry?.isIntersecting) {
				node.classList.add('is-in');
				io.disconnect();
			}
		},
		{ rootMargin: '0px 0px -8% 0px' }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}
