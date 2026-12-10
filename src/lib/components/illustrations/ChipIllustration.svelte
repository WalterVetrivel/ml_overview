<script lang="ts">
	/** A microchip with a small neural network on its die. Decorative unless `label` is given. */
	let { label }: { label?: string } = $props();
</script>

<svg
	class="illustration"
	viewBox="0 0 240 200"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"
>
	<!-- pins on four sides -->
	<path
		d="M84 34v14M84 152v14M44 64h14M182 64h14M102 34v14M102 152v14M44 82h14M182 82h14M120 34v14M120 152v14M44 100h14M182 100h14M138 34v14M138 152v14M44 118h14M182 118h14M156 34v14M156 152v14M44 136h14M182 136h14"
		class="line"
	/>
	<!-- package and die -->
	<rect x="58" y="48" width="124" height="104" rx="10" class="fill-primary" />
	<rect x="74" y="62" width="92" height="76" rx="6" class="soft" />
	<!-- a small neural network: three inputs, two hidden units, one output -->
	<path
		d="M92 76L120 88M92 76L120 112M92 100L120 88M92 100L120 112M92 124L120 88M92 124L120 112M120 88L148 100M120 112L148 100"
		class="line thin"
	/>
	<circle cx="92" cy="76" r="6" class="line fill-surface" />
	<circle cx="92" cy="100" r="6" class="line fill-surface" />
	<circle cx="92" cy="124" r="6" class="line fill-surface" />
	<circle cx="120" cy="88" r="6" class="line fill-surface" />
	<circle cx="120" cy="112" r="6" class="line fill-surface" />
	<circle cx="148" cy="100" r="7" class="fill-accent" />
	<!-- pin 1 marker -->
	<circle cx="68" cy="58" r="3" class="fill-surface" />
	<!-- spark of insight -->
	<path d="M200 28l4-10 4 10 10 4-10 4-4 10-4-10-10-4z" class="fill-accent" />
</svg>

<style>
	.illustration {
		inline-size: 100%;
		block-size: auto;
		max-inline-size: 20rem;
	}
	.line {
		fill: none;
		stroke: var(--ink-strong);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.soft {
		fill: var(--primary-soft);
	}
	.fill-surface {
		fill: var(--surface);
	}
	.fill-primary {
		fill: var(--primary);
	}
	.fill-accent {
		fill: var(--accent);
	}
	.thin {
		stroke-width: 1.5;
	}
</style>
