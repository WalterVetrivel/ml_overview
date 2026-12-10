<script lang="ts">
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { cleanChips } from '#lib/data/datasets.ts';
	import { fitLinear, metrics } from '#lib/ml/index.ts';
	import { motionAllowed } from '#lib/client/settings.svelte.ts';

	/**
	 * "Fit it yourself": switching activity against power for the simulated chips (Lab 2). Two
	 * sliders set the line; the average miss (MAE) updates as they move. "Let the model fit" moves
	 * the line to the least-squares fit. A third slider picks an activity and reads off the power.
	 */
	const rows = cleanChips();
	const xs = rows.map((r) => r.activity_pct);
	const ys = rows.map((r) => r.power_mw);
	const points = rows.map((r) => ({ x: r.activity_pct, y: r.power_mw, label: r.chip_id }));
	const best = fitLinear(
		xs.map((x) => [x]),
		ys
	);
	const bestSlope = best.weights[0];
	const bestIntercept = best.bias;
	const bestMae = metrics.mae(
		ys,
		xs.map((x) => bestIntercept + bestSlope * x)
	);

	let slope = $state(5);
	let intercept = $state(200);
	let activity = $state(40);
	let fitted = $state(false);
	let status = $state('');

	let mae = $derived(
		metrics.mae(
			ys,
			xs.map((x) => intercept + slope * x)
		)
	);
	let predicted = $derived(intercept + slope * activity);
	const fmt = (v: number, d = 1) => v.toFixed(d);

	let frame: number | undefined;
	function letModelFit() {
		cancelAnimationFrame(frame ?? 0);
		const target = {
			slope: Math.round(bestSlope * 10) / 10,
			intercept: Math.round(bestIntercept)
		};
		const done = () => {
			slope = target.slope;
			intercept = target.intercept;
			fitted = true;
			status = `The model's line: power ≈ ${fmt(bestIntercept, 0)} + ${fmt(bestSlope)} × activity. Average miss ${fmt(bestMae, 0)} mW.`;
		};
		if (!motionAllowed()) return done();
		// Glide the sliders to the best line over half a second.
		const start = { slope, intercept };
		const t0 = performance.now();
		const tick = (now: number) => {
			const t = Math.min(1, (now - t0) / 500);
			const e = 1 - (1 - t) ** 3;
			slope = start.slope + (target.slope - start.slope) * e;
			intercept = start.intercept + (target.intercept - start.intercept) * e;
			if (t < 1) frame = requestAnimationFrame(tick);
			else done();
		};
		frame = requestAnimationFrame(tick);
	}

	$effect(() => () => cancelAnimationFrame(frame ?? 0));

	function userMoved() {
		fitted = false;
	}
</script>

<div class="fit-line chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<div class="sliders">
				<div oninput={userMoved}>
					<Slider
						label="Slope"
						bind:value={slope}
						min={0}
						max={25}
						step={0.1}
						format={(v: number) => `${v.toFixed(1)} mW per %`}
						description="How much power rises for each extra 1 % of switching activity."
					/>
				</div>
				<div oninput={userMoved}>
					<Slider
						label="Starting point"
						bind:value={intercept}
						min={0}
						max={400}
						step={5}
						format={(v: number) => `${v.toFixed(0)} mW`}
						description="The power the line gives at 0 % activity, mostly leakage."
					/>
				</div>
			</div>
			<p class="score">
				Average miss (MAE): <strong>{fmt(mae, 0)} mW</strong>
				{#if !fitted}<span class="muted">(the best possible is {fmt(bestMae, 0)} mW)</span>{/if}
			</p>
			<button type="button" class="button button-primary" onclick={letModelFit}>
				<Sparkles aria-hidden="true" size={18} /> Let the model fit
			</button>
			<p class="visually-hidden" role="status">{status}</p>
		</div>
		<div class="chart-side">
			<XYChart
				title="Switching activity and power of {rows.length} simulated chips"
				summary="Power tends to rise with activity, but the points are spread out because voltage and clock also change. The dashed line is your line."
				xLabel="Switching activity (%)"
				yLabel="Power (mW)"
				series={[{ name: 'Chips', points }]}
				xDomain={[0, 70]}
				yDomain={[0, 1600]}
				lines={[
					{
						name: fitted ? "Model's line" : 'Your line',
						from: [0, intercept],
						to: [70, intercept + slope * 70]
					}
				]}
			>
				{#snippet overlay(s: Scales)}
					<g class="prediction" aria-hidden="true">
						<line x1={s.x(activity)} x2={s.x(activity)} y1={s.bottom} y2={s.y(predicted)} />
						<line x1={s.left} x2={s.x(activity)} y1={s.y(predicted)} y2={s.y(predicted)} />
						<circle cx={s.x(activity)} cy={s.y(predicted)} r="7" />
					</g>
				{/snippet}
			</XYChart>

			<div class="panel glass">
				<Slider
					label="Predict for an activity of"
					bind:value={activity}
					min={10}
					max={60}
					step={5}
					format={(v) => `${v} %`}
				/>
				<p class="answer" aria-live="polite">
					Predicted power at {activity} % activity: <strong>{fmt(predicted, 0)} mW</strong>
					{#if !fitted}<span class="muted">(using your line)</span>{/if}
				</p>
			</div>
		</div>
	</div>
</div>

<style>
	.fit-line {
		display: grid;
		gap: var(--space-4);
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
		justify-items: start;
	}
	.sliders {
		display: grid;
		gap: var(--space-4);
		inline-size: 100%;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
	}
	.score,
	.answer {
		font-size: var(--step-0);
	}
	.score strong,
	.answer strong {
		font-family: var(--font-heading);
		font-size: var(--step-1);
		color: var(--ink-strong);
	}
	.muted {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.prediction line {
		stroke: var(--accent-text);
		stroke-width: 1.5;
		stroke-dasharray: 3 3;
	}
	.prediction circle {
		fill: var(--accent);
		stroke: var(--surface);
		stroke-width: 2;
	}
</style>
