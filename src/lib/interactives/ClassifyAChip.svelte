<script lang="ts">
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import ConfusionMatrix from '#lib/components/charts/ConfusionMatrix.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { cleanChips } from '#lib/data/datasets.ts';
	import {
		fitLogistic,
		fitScaler,
		metrics,
		predictProba,
		trainTestSplit,
		transform
	} from '#lib/ml/index.ts';

	/**
	 * Predicting chip test failure. A logistic regression learns pass or fail from clock frequency
	 * and supply voltage. Place a new chip by tapping the chart or with two sliders.
	 * The threshold slider moves the boundary and updates the confusion matrix on the test chips.
	 */
	const rows = cleanChips();
	const { train, test } = trainTestSplit(rows, 0.2, 42);
	const features = (r: (typeof rows)[number]) => [r.clock_mhz, r.supply_voltage_v];
	const label = (r: (typeof rows)[number]) => (r.result === 'Fail' ? 1 : 0);
	const scaler = fitScaler(train.map(features));
	const model = fitLogistic(transform(train.map(features), scaler), train.map(label));
	const testProba = predictProba(model, transform(test.map(features), scaler));
	const testTruth = test.map(label);

	const toPoint = (r: (typeof rows)[number]) => ({
		x: r.clock_mhz,
		y: r.supply_voltage_v,
		label: `${r.chip_id}: ${r.result}`
	});
	const series = [
		{ name: 'Pass', points: train.filter((r) => r.result === 'Pass').map(toPoint), slot: 0 },
		{ name: 'Fail', points: train.filter((r) => r.result === 'Fail').map(toPoint), slot: 1 }
	];

	const id = $props.id();
	const xDomain: [number, number] = [150, 950];
	const yDomain: [number, number] = [0.78, 1.22];
	let clock = $state(800);
	let volts = $state(0.85);
	let threshold = $state(0.5);

	const failChance = (s: number, t: number) => predictProba(model, transform([[s, t]], scaler))[0];
	let chance = $derived(failChance(clock, volts));
	let verdict = $derived(chance >= threshold ? 'likely to fail' : 'likely to pass');
	let counts = $derived(metrics.confusion(testTruth, testProba, threshold));

	/** Voltage on the boundary at a given clock: where the chance of failing equals the threshold. */
	function boundaryVolts(s: number): number {
		const logit = Math.log(threshold / (1 - threshold));
		const zs = (s - scaler.mean[0]) / scaler.sd[0];
		const zt = (logit - model.bias - model.weights[0] * zs) / model.weights[1];
		return zt * scaler.sd[1] + scaler.mean[1];
	}

	function pick(x: number, y: number) {
		clock = Math.round(Math.min(900, Math.max(200, x)) / 10) * 10;
		volts = Math.round(Math.min(1.2, Math.max(0.8, y)) * 100) / 100;
	}

	const pct = (v: number) => `${Math.round(v * 100)} %`;
</script>

<div class="classify chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<p class="hint">Tap the chart to place a new chip, or use the sliders.</p>
			<div class="sliders">
				<Slider
					label="Clock frequency"
					bind:value={clock}
					min={200}
					max={900}
					step={10}
					format={(v) => `${v} MHz`}
				/>
				<Slider
					label="Supply voltage"
					bind:value={volts}
					min={0.8}
					max={1.2}
					step={0.01}
					format={(v: number) => `${v.toFixed(2)} V`}
				/>
			</div>
			<p class="answer" aria-live="polite">
				A chip at {clock} MHz and {volts.toFixed(2)} V is <strong>{verdict}</strong>. Chance of
				failing:
				{pct(chance)}.
			</p>
		</div>
		<div class="chart-side">
			<XYChart
				title="Clock frequency and supply voltage of {train.length} training chips"
				summary="Fast clocks at low voltage tend to fail timing. The dashed line is the boundary the model learned; chips below it are predicted to fail."
				xLabel="Clock frequency (MHz)"
				yLabel="Supply voltage (V)"
				{series}
				{xDomain}
				{yDomain}
				decimals={2}
				onpick={pick}
			>
				{#snippet overlay(s: Scales)}
					{@const y0 = boundaryVolts(xDomain[0])}
					{@const y1 = boundaryVolts(xDomain[1])}
					<g aria-hidden="true">
						<clipPath id="{id}-clip">
							<rect x={s.left} y={s.top} width={s.right - s.left} height={s.bottom - s.top} />
						</clipPath>
						<line
							class="boundary"
							clip-path="url(#{id}-clip)"
							x1={s.x(xDomain[0])}
							y1={s.y(y0)}
							x2={s.x(xDomain[1])}
							y2={s.y(y1)}
						/>
						<g class="new-chip" class:fail={chance >= threshold}>
							<circle cx={s.x(clock)} cy={s.y(volts)} r="11" />
							<text x={s.x(clock)} y={s.y(volts)} text-anchor="middle" dominant-baseline="central">
								?
							</text>
						</g>
					</g>
				{/snippet}
			</XYChart>

			<div class="panel glass">
				<Slider
					label="Threshold"
					bind:value={threshold}
					min={0.1}
					max={0.9}
					step={0.05}
					format={pct}
					description="A chip counts as a predicted failure when its chance of failing is at least this. A lower threshold catches more failures but raises more false alarms."
				/>
				<ConfusionMatrix
					caption="Results on {test.length} test chips the model did not see"
					{counts}
					positive="Fail"
					negative="Pass"
				/>
			</div>
		</div>
	</div>
</div>

<style>
	.classify {
		display: grid;
		gap: var(--space-4);
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
	}
	.hint {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.sliders {
		display: grid;
		gap: var(--space-4);
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
	}
	.answer strong {
		font-family: var(--font-heading);
		color: var(--ink-strong);
	}
	.boundary {
		stroke: var(--ink-strong);
		stroke-width: 2;
		stroke-dasharray: 7 5;
	}
	.new-chip circle {
		fill: var(--surface);
		stroke: var(--data-1);
		stroke-width: 3;
	}
	.new-chip.fail circle {
		stroke: var(--data-2);
		stroke-dasharray: 4 2;
	}
	.new-chip text {
		fill: var(--ink-strong);
		font-size: 14px;
		font-weight: 800;
	}
</style>
