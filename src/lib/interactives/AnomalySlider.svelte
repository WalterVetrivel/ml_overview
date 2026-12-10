<script lang="ts">
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { railLog } from '#lib/data/datasets.ts';
	import { zScoreFlags } from '#lib/ml/index.ts';

	/**
	 * Anomaly detection on the supply voltage log (Lab 3). A reading is flagged when it is more
	 * than a set number of standard deviations from the average. Higher sensitivity means a lower
	 * limit, so more readings are flagged. The longest high run is labelled.
	 */
	const volts = railLog.map((r) => r.rail_voltage_v);
	let sensitivity = $state(3);
	let limit = $derived(4.25 - 0.5 * sensitivity);
	let flags = $derived(zScoreFlags(volts, limit));
	let flagged = $derived(railLog.filter((_, i) => flags[i]));
	let realFaults = $derived(flagged.filter((r) => r.fault !== 'none').length);

	const average = volts.reduce((s, v) => s + v, 0) / volts.length;

	/** The longest run of flagged readings above the average, if any. */
	let highRun = $derived.by(() => {
		let best: { start: number; end: number } | null = null;
		let start = -1;
		for (let i = 0; i <= flags.length; i++) {
			const high = i < flags.length && flags[i] && volts[i] > average;
			if (high && start < 0) start = i;
			if (!high && start >= 0) {
				if (!best || i - 1 - start > best.end - best.start) best = { start, end: i - 1 };
				start = -1;
			}
		}
		return best && best.end - best.start >= 5 ? best : null;
	});

	let series = $derived([
		{
			name: 'Rail voltage',
			points: railLog.map((r) => ({ x: r.time_min, y: r.rail_voltage_v })),
			slot: 0,
			draw: 'line' as const
		},
		{
			name: 'Flagged as unusual',
			points: flagged.map((r) => ({ x: r.time_min, y: r.rail_voltage_v })),
			slot: 3,
			draw: 'points' as const
		}
	]);
</script>

<div class="anomaly chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<Slider
				label="Sensitivity"
				bind:value={sensitivity}
				min={1}
				max={6}
				step={0.5}
				format={(v) => String(v)}
				description="Higher sensitivity flags readings closer to normal."
			/>
			<p aria-live="polite">
				Flags readings more than <strong>{limit.toFixed(2)}</strong> standard deviations from the
				average of {average.toFixed(3)} V:
				<strong>{flagged.length} of {volts.length}</strong> readings flagged, {realFaults} of them during
				a real fault.
				{#if highRun}
					A run of {highRun.end - highRun.start + 1} high readings from minute
					{Math.round(railLog[highRun.start].time_min)} looks like the voltage regulator drifting.
				{/if}
			</p>
		</div>
		<div class="chart-side">
			<XYChart
				title="Supply rail voltage on an embedded board over three hours"
				summary="The voltage stays near 3.3 V, with a few odd readings, a short dip and a steady climb near the end. Diamonds mark readings the rule flags."
				xLabel="Time (minutes)"
				yLabel="Rail voltage (V)"
				{series}
				kind="line"
				yDomain={[2.95, 3.75]}
				decimals={3}
			>
				{#snippet overlay(s: Scales)}
					{#if highRun}
						{@const x0 = s.x(railLog[highRun.start].time_min)}
						{@const x1 = s.x(railLog[highRun.end].time_min)}
						<g class="run" aria-hidden="true">
							<rect x={x0 - 4} y={s.top} width={x1 - x0 + 8} height={s.bottom - s.top} />
							<text x={x0 - 8} y={s.top + 16} text-anchor="end">Possible regulator drift</text>
						</g>
					{/if}
				{/snippet}
			</XYChart>
		</div>
	</div>
</div>

<style>
	.anomaly {
		display: grid;
		gap: var(--space-4);
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
	}
	.panel strong {
		color: var(--ink-strong);
	}
	.run rect {
		fill: var(--danger-soft);
		opacity: 0.6;
	}
	.run text {
		fill: var(--danger);
		font-size: 13px;
		font-weight: 800;
	}
</style>
