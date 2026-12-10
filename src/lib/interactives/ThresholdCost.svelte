<script lang="ts">
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import ConfusionMatrix from '#lib/components/charts/ConfusionMatrix.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { cleanChips, type CleanChip } from '#lib/data/datasets.ts';
	import {
		fitLogistic,
		fitScaler,
		metrics,
		predictProba,
		trainTestSplit,
		transform
	} from '#lib/ml/index.ts';

	/**
	 * Choosing a threshold by cost. A logistic regression predicts which chips will fail their
	 * timing test from all four settings. Two sliders set what each kind of mistake costs; the
	 * threshold slider moves the cut-off. The chart shows the total cost on the test chips at every
	 * threshold, so the cheapest one is easy to see.
	 */
	const rows = cleanChips();
	const { train, test } = trainTestSplit(rows, 0.3, 42);
	const features = (r: CleanChip) => [
		r.supply_voltage_v,
		r.clock_mhz,
		r.temperature_c,
		r.activity_pct
	];
	const label = (r: CleanChip) => (r.result === 'Fail' ? 1 : 0);
	const scaler = fitScaler(train.map(features));
	const model = fitLogistic(transform(train.map(features), scaler), train.map(label));
	const proba = predictProba(model, transform(test.map(features), scaler));
	const truth = test.map(label);
	const failures = truth.filter((t) => t === 1).length;

	let threshold = $state(0.5);
	let missCost = $state(2000);
	let alarmCost = $state(200);

	const thresholds = Array.from({ length: 19 }, (_, i) => (i + 1) / 20);
	const costAt = (t: number) => {
		const c = metrics.confusion(truth, proba, t);
		return c.fn * missCost + c.fp * alarmCost;
	};
	let counts = $derived(metrics.confusion(truth, proba, threshold));
	let cost = $derived(counts.fn * missCost + counts.fp * alarmCost);
	let curve = $derived(thresholds.map((t) => ({ x: t, y: costAt(t) })));
	let best = $derived(curve.reduce((a, b) => (b.y < a.y ? b : a)));
	let yMax = $derived(Math.max(...curve.map((p) => p.y)) * 1.1 || 1);

	const rupees = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`;
	const pct = (v: number) => `${Math.round(v * 100)} %`;
</script>

<div class="threshold chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<div class="sliders">
				<Slider
					label="Cost of a missed failure"
					bind:value={missCost}
					min={500}
					max={5000}
					step={100}
					format={rupees}
					description="A faulty chip ships and comes back from a customer."
				/>
				<Slider
					label="Cost of a false alarm"
					bind:value={alarmCost}
					min={50}
					max={1000}
					step={50}
					format={rupees}
					description="A good chip is sent for a slower second test."
				/>
				<Slider
					label="Threshold"
					bind:value={threshold}
					min={0.05}
					max={0.95}
					step={0.05}
					format={pct}
					description="A chip counts as a predicted failure when its chance of failing is at least this."
				/>
			</div>
			<p class="answer" aria-live="polite">
				Total cost at {pct(threshold)}: <strong>{rupees(cost)}</strong>. The cheapest threshold is
				{pct(best.x)}, at {rupees(best.y)}.
			</p>
		</div>
		<div class="chart-side">
			<XYChart
				title="Total cost of mistakes on {test.length} test chips at each threshold"
				summary="The cost falls and then rises again. With costly misses, the lowest point is at a threshold below 50 %."
				xLabel="Threshold"
				yLabel="Total cost (₹)"
				series={[{ name: 'Total cost', points: curve, draw: 'both' }]}
				kind="line"
				xDomain={[0, 1]}
				yDomain={[0, yMax]}
				decimals={2}
			>
				{#snippet overlay(s: Scales)}
					<g class="marker" aria-hidden="true">
						<line x1={s.x(threshold)} x2={s.x(threshold)} y1={s.top} y2={s.bottom} />
						<circle cx={s.x(threshold)} cy={s.y(cost)} r="7" />
					</g>
				{/snippet}
			</XYChart>
			<div class="panel glass">
				<ConfusionMatrix
					caption="Results on {test.length} test chips, {failures} of which really fail"
					{counts}
					positive="Fail"
					negative="Pass"
				/>
			</div>
		</div>
	</div>
</div>

<style>
	.threshold {
		display: grid;
		gap: var(--space-4);
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
	}
	.sliders {
		display: grid;
		gap: var(--space-4);
	}
	.answer strong {
		font-family: var(--font-heading);
		color: var(--ink-strong);
	}
	.marker line {
		stroke: var(--accent-text);
		stroke-width: 1.5;
		stroke-dasharray: 4 4;
	}
	.marker circle {
		fill: var(--accent);
		stroke: var(--surface);
		stroke-width: 2;
	}
</style>
