<script lang="ts">
	import type { AlgorithmId } from '#lib/content/algorithms.ts';

	/**
	 * A small diagram of how one algorithm works. Classes differ by shape as well as colour:
	 * circles (blue), squares (orange) and triangles (purple).
	 */
	let { id, label }: { id: AlgorithmId; label: string } = $props();
	const uid = $props.id();
	const arrow = `${uid}-arrow`;

	type P = [number, number];

	const linear: P[] = [
		[50, 146],
		[80, 156],
		[105, 118],
		[130, 138],
		[160, 90],
		[185, 112],
		[215, 64],
		[240, 84],
		[270, 38]
	];
	const lineY = (x: number) => 165 - 0.48 * (x - 40);

	const sCurve = Array.from({ length: 55 }, (_, i) => {
		const x = 40 + i * 5;
		const y = 170 - 140 / (1 + Math.exp(-(x - 165) / 16));
		return `${x},${y.toFixed(1)}`;
	}).join(' ');

	const svmCircles: P[] = [
		[50, 150],
		[60, 110],
		[90, 70],
		[130, 40],
		[100, 100]
	];
	const svmSquares: P[] = [
		[220, 150],
		[250, 110],
		[200, 180],
		[275, 75],
		[275, 165]
	];
	const svmSupport = {
		circles: [
			[109.4, 115.6],
			[172.4, 59.6]
		] as P[],
		squares: [
			[165.6, 124.4],
			[228.6, 68.4]
		] as P[]
	};

	const knnNew: P = [160, 100];
	const knnNear: { p: P; shape: 'circle' | 'square' }[] = [
		{ p: [130, 85], shape: 'circle' },
		{ p: [178, 76], shape: 'circle' },
		{ p: [150, 128], shape: 'square' }
	];
	const knnCircles: P[] = [
		[90, 50],
		[110, 35],
		[65, 95],
		[205, 38],
		[245, 60]
	];
	const knnSquares: P[] = [
		[225, 150],
		[255, 120],
		[265, 172],
		[200, 172],
		[105, 165]
	];

	const clusters: { shape: 'circle' | 'square' | 'triangle'; pts: P[]; from: P; to: P }[] = [
		{
			shape: 'circle',
			pts: [
				[62, 50],
				[90, 42],
				[75, 74],
				[102, 68],
				[58, 82]
			],
			from: [125, 105],
			to: [78, 63]
		},
		{
			shape: 'square',
			pts: [
				[215, 42],
				[248, 50],
				[225, 78],
				[255, 80],
				[205, 62]
			],
			from: [170, 28],
			to: [230, 62]
		},
		{
			shape: 'triangle',
			pts: [
				[132, 142],
				[160, 132],
				[180, 156],
				[142, 170],
				[168, 176]
			],
			from: [215, 128],
			to: [156, 155]
		}
	];

	const crowd: P[] = [
		[90, 110],
		[100, 132],
		[115, 104],
		[122, 126],
		[105, 150],
		[132, 142],
		[82, 136],
		[128, 112],
		[110, 122],
		[145, 128],
		[95, 92],
		[140, 100]
	];

	/** A point on the cross for a k-means centre. */
	const cross = ([x, y]: P, r = 7) =>
		`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`;
	const triangle = ([x, y]: P, r = 7) =>
		`${x},${y - r} ${x + r},${y + r * 0.8} ${x - r},${y + r * 0.8}`;
	/** A line from a to b that stops short of b, so the arrow head does not cover the mark. */
	const shorten = (a: P, b: P, by = 10) => {
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const len = Math.hypot(dx, dy);
		return [b[0] - (dx / len) * by, b[1] - (dy / len) * by];
	};
</script>

{#snippet circle(p: P, extra = '')}
	<circle cx={p[0]} cy={p[1]} r="6" class={['a', extra]} />
{/snippet}
{#snippet square(p: P, extra = '')}
	<rect x={p[0] - 6} y={p[1] - 6} width="12" height="12" rx="2" class={['b', extra]} />
{/snippet}
{#snippet tri(p: P)}
	<polygon points={triangle(p)} class="c" />
{/snippet}
{#snippet axes()}
	<path d="M30 15V185H305" class="axis" />
{/snippet}
{#snippet box(x: number, y: number, w: number, text: string, kind = 'q')}
	<rect {x} {y} width={w} height="32" rx="8" class={['box', kind]} />
	<text x={x + w / 2} y={y + 21} class="label" text-anchor="middle">{text}</text>
{/snippet}
{#snippet miniTree(cx: number, vote: string, pass: boolean)}
	<path
		d="M{cx} 26L{cx - 26} 56M{cx} 26L{cx + 26} 56M{cx - 26} 56L{cx - 38} 86M{cx - 26} 56L{cx -
			14} 86M{cx + 26} 56L{cx + 14} 86M{cx + 26} 56L{cx + 38} 86"
		class="edge"
	/>
	<circle {cx} cy="26" r="7" class="node" />
	<circle cx={cx - 26} cy="56" r="6" class="node" />
	<circle cx={cx + 26} cy="56" r="6" class="node" />
	{#each [-38, -14, 14, 38] as dx (dx)}
		<circle cx={cx + dx} cy="86" r="5" class="node leaf" />
	{/each}
	<rect x={cx - 26} y="100" width="52" height="24" rx="6" class={['box', pass ? 'pass' : 'fail']} />
	<text x={cx} y="117" class="label" text-anchor="middle">{vote}</text>
	<path d="M{cx} 128L{(cx + 160) / 2} 148" class="edge" marker-end="url(#{arrow})" />
{/snippet}

<svg class="algorithm" viewBox="0 0 320 200" role="img" aria-label={label} focusable="false">
	<defs>
		<marker
			id={arrow}
			viewBox="0 0 10 10"
			refX="8"
			refY="5"
			markerWidth="7"
			markerHeight="7"
			orient="auto-start-reverse"
		>
			<path d="M0 0L10 5L0 10z" class="head" />
		</marker>
	</defs>

	{#if id === 'linear-regression'}
		{@render axes()}
		{#each linear as p (p[0])}
			<path d="M{p[0]} {p[1]}V{lineY(p[0])}" class="residual" />
		{/each}
		<path d="M40 {lineY(40)}L295 {lineY(295)}" class="fit" />
		{#each linear as p (p[0])}{@render circle(p)}{/each}
	{:else if id === 'logistic-regression'}
		{@render axes()}
		<path d="M30 100H305" class="threshold" />
		<text x="36" y="26" class="label">1 pass</text>
		<text x="36" y="94" class="label">0.5</text>
		<text x="36" y="164" class="label">0 fail</text>
		<polyline points={sCurve} class="fit" />
		{#each [80, 105, 130, 150, 178] as x (x)}{@render square([x, 170])}{/each}
		{#each [140, 190, 215, 240, 265, 290] as x (x)}{@render circle([x, 30])}{/each}
	{:else if id === 'decision-tree'}
		<path d="M140 47L70 88M180 47L245 82M225 114L200 150M265 114L290 150" class="edge" />
		<text x="94" y="66" class="small" text-anchor="end">yes</text>
		<text x="222" y="60" class="small">no</text>
		<text x="200" y="134" class="small" text-anchor="end">yes</text>
		<text x="286" y="134" class="small">no</text>
		{@render box(95, 15, 130, 'Voltage < 0.9 V?')}
		{@render box(35, 88, 70, 'Fail', 'fail')}
		{@render box(180, 82, 130, 'Clock > 850 MHz?')}
		{@render box(170, 150, 60, 'Fail', 'fail')}
		{@render box(260, 150, 56, 'Pass', 'pass')}
	{:else if id === 'random-forest'}
		{@render miniTree(60, 'Pass', true)}
		{@render miniTree(160, 'Fail', false)}
		{@render miniTree(260, 'Pass', true)}
		<rect x="95" y="152" width="130" height="36" rx="8" class="box pass" />
		<text x="160" y="175" class="label strong" text-anchor="middle">Vote: Pass, 2 to 1</text>
	{:else if id === 'svm'}
		<path d="M55.4 163.6L235.4 3.6M84.6 196.4L264.6 36.4" class="margin" />
		<path d="M70 180L250 20" class="fit" />
		{#each svmCircles as p (p.join())}{@render circle(p)}{/each}
		{#each svmSquares as p (p.join())}{@render square(p)}{/each}
		{#each svmSupport.circles as p (p.join())}
			<circle cx={p[0]} cy={p[1]} r="11" class="ring" />
			{@render circle(p)}
		{/each}
		{#each svmSupport.squares as p (p.join())}
			<circle cx={p[0]} cy={p[1]} r="12" class="ring" />
			{@render square(p)}
		{/each}
		<text x="300" y="196" class="label" text-anchor="end">widest gap</text>
	{:else if id === 'knn'}
		<circle cx={knnNew[0]} cy={knnNew[1]} r="44" class="reach" />
		{#each knnNear as n (n.p.join())}
			<path d="M{knnNew[0]} {knnNew[1]}L{n.p[0]} {n.p[1]}" class="edge thin" />
		{/each}
		{#each knnCircles as p (p.join())}{@render circle(p)}{/each}
		{#each knnSquares as p (p.join())}{@render square(p)}{/each}
		{#each knnNear as n (n.p.join())}
			{#if n.shape === 'circle'}{@render circle(n.p)}{:else}{@render square(n.p)}{/if}
		{/each}
		<circle cx={knnNew[0]} cy={knnNew[1]} r="10" class="new" />
		<text x={knnNew[0]} y={knnNew[1] + 5} class="label on-new" text-anchor="middle">?</text>
		<text x="300" y="196" class="label" text-anchor="end">k = 3</text>
	{:else if id === 'k-means'}
		{#each clusters as c (c.shape)}
			{#each c.pts as p (p.join())}
				{#if c.shape === 'circle'}{@render circle(p)}{:else if c.shape === 'square'}{@render square(
						p
					)}{:else}{@render tri(p)}{/if}
			{/each}
		{/each}
		{#each clusters as c (c.shape)}
			{@const end = shorten(c.from, c.to, 11)}
			<path d={cross(c.from, 6)} class="centre old" />
			<path
				d="M{c.from[0]} {c.from[1]}L{end[0]} {end[1]}"
				class="move"
				marker-end="url(#{arrow})"
			/>
			<path d={cross(c.to)} class="centre" />
		{/each}
	{:else if id === 'isolation-forest'}
		<rect x="200" y="10" width="110" height="70" class="isolated" />
		<path d="M200 10V190" class="cut" />
		<path d="M200 80H310" class="cut" />
		<text x="194" y="186" class="small" text-anchor="end">cut 1</text>
		<text x="306" y="96" class="small" text-anchor="end">cut 2</text>
		{#each crowd as p (p.join())}{@render circle(p)}{/each}
		<circle cx="258" cy="42" r="12" class="ring" />
		{@render square([258, 42])}
	{/if}
</svg>

<style>
	.algorithm {
		display: block;
		inline-size: 100%;
		max-inline-size: 26rem;
		block-size: auto;
		margin-inline: auto;
		overflow: visible;
	}
	.axis,
	.edge,
	.fit,
	.residual,
	.threshold,
	.margin,
	.move,
	.cut,
	.centre {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.axis {
		stroke: var(--muted);
		stroke-width: 1.5;
		opacity: 0.6;
	}
	.edge {
		stroke: var(--muted);
		stroke-width: 1.5;
	}
	.thin {
		stroke-dasharray: 3 3;
	}
	.fit {
		stroke: var(--ink-strong);
		stroke-width: 2.5;
	}
	.residual,
	.threshold,
	.margin,
	.cut {
		stroke: var(--muted);
		stroke-width: 1.5;
		stroke-dasharray: 4 4;
	}
	.cut {
		stroke: var(--ink-strong);
		stroke-width: 2;
	}
	.a {
		fill: var(--tone-sky);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.b {
		fill: var(--tone-orange);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.c {
		fill: var(--tone-purple);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.ring {
		fill: none;
		stroke: var(--ink-strong);
		stroke-width: 1.5;
	}
	.reach {
		fill: var(--tone-sky-soft);
		stroke: var(--tone-sky);
		stroke-width: 1.5;
		stroke-dasharray: 4 4;
	}
	.new {
		fill: var(--ink-strong);
	}
	.label.on-new {
		fill: var(--surface);
		font-weight: 700;
	}
	.box {
		stroke-width: 1.5;
	}
	.box.q {
		fill: var(--tone-navy-soft);
		stroke: var(--tone-navy);
	}
	.box.pass {
		fill: var(--tone-sky-soft);
		stroke: var(--tone-sky);
	}
	.box.fail {
		fill: var(--tone-orange-soft);
		stroke: var(--tone-orange);
	}
	.node {
		fill: var(--surface);
		stroke: var(--tone-navy);
		stroke-width: 2;
	}
	.leaf {
		stroke-width: 1.5;
	}
	.label {
		fill: var(--ink);
		font-size: 13px;
	}
	.strong {
		font-weight: 700;
	}
	.small {
		fill: var(--muted);
		font-size: 11px;
	}
	.head {
		fill: var(--ink-strong);
	}
	.move {
		stroke: var(--ink-strong);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.centre {
		stroke: var(--ink-strong);
		stroke-width: 3;
	}
	.centre.old {
		stroke: var(--muted);
		stroke-width: 2;
	}
	.isolated {
		fill: var(--tone-orange-soft);
	}

	@media (forced-colors: active) {
		.a,
		.b,
		.c,
		.new,
		.head {
			fill: CanvasText;
		}
		.label,
		.small {
			fill: CanvasText;
		}
	}
</style>
