<!-- Site mark: a chip with a data point on its die. Decorative; the site name sits beside it. -->
<svg class="logo" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
	<rect x="1" y="1" width="30" height="30" rx="7" class="tile" />
	<rect x="10" y="10" width="12" height="12" rx="2" class="layers" />
	<path d="M13 6v3M19 6v3M13 23v3M19 23v3M6 13h3M6 19h3M23 13h3M23 19h3" class="layers" />
	<circle cx="16" cy="16" r="2.5" class="dot" />
</svg>

<style>
	.logo {
		flex: none;
	}
	.tile {
		fill: var(--primary);
	}
	.layers {
		stroke: var(--on-primary);
		stroke-width: 2;
		stroke-linecap: round;
		fill: none;
	}
	.dot {
		fill: var(--accent);
	}
</style>
