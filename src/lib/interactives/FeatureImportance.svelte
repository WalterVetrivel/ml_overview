<script lang="ts">
	import BarChart from '#lib/components/charts/BarChart.svelte';
	import ChoiceGroup from '#lib/components/ui/ChoiceGroup.svelte';
	import { cleanChips, type CleanChip } from '#lib/data/datasets.ts';
	import {
		createRng,
		fitLinear,
		metrics,
		predictLinear,
		shuffle,
		trainTestSplit
	} from '#lib/ml/index.ts';

	/**
	 * Permutation importance. A linear regression predicts power or path delay from the four
	 * settings. Shuffling one feature in the test set breaks its link to the label; the bigger the
	 * rise in the average miss, the more the model relies on that feature.
	 */
	type Target = 'power_mw' | 'delay_ns';
	const FEATURES = [
		{ key: 'supply_voltage_v', label: 'Supply voltage' },
		{ key: 'clock_mhz', label: 'Clock frequency' },
		{ key: 'temperature_c', label: 'Temperature' },
		{ key: 'activity_pct', label: 'Switching activity' }
	] as const;
	const TARGETS: Record<Target, { label: string; unit: string; decimals: number }> = {
		power_mw: { label: 'Power', unit: 'mW', decimals: 0 },
		delay_ns: { label: 'Path delay', unit: 'ns', decimals: 3 }
	};

	const rows = cleanChips();
	const { train, test } = trainTestSplit(rows, 0.3, 42);
	const X = (list: CleanChip[]) => list.map((r) => FEATURES.map((f) => r[f.key]));

	function importance(target: Target) {
		const y = (list: CleanChip[]) => list.map((r) => r[target]);
		const model = fitLinear(X(train), y(train));
		const Xt = X(test);
		const yt = y(test);
		const base = metrics.mae(yt, predictLinear(model, Xt));
		const bars = FEATURES.map((f, j) => {
			// Average over a few shuffles so one lucky order does not decide the answer.
			let rise = 0;
			for (let s = 0; s < 5; s++) {
				const column = shuffle(
					Xt.map((r) => r[j]),
					createRng(100 + s)
				);
				const shuffled = Xt.map((r, i) => r.map((v, k) => (k === j ? column[i] : v)));
				rise += metrics.mae(yt, predictLinear(model, shuffled)) - base;
			}
			return { label: f.label, value: Math.max(0, rise / 5) };
		});
		return { base, bars };
	}

	let target = $state<Target>('power_mw');
	let t = $derived(TARGETS[target]);
	let result = $derived(importance(target));
	let top = $derived(result.bars.reduce((a, b) => (b.value > a.value ? b : a)));
	const options = (Object.keys(TARGETS) as Target[]).map((k) => ({
		value: k,
		label: TARGETS[k].label
	}));
</script>

<div class="importance chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<ChoiceGroup legend="The model predicts" {options} bind:value={target} />
			<p aria-live="polite">
				With every feature in place, the model misses by
				<strong>{result.base.toFixed(t.decimals)} {t.unit}</strong> on average. Shuffling
				<strong>{top.label.toLowerCase()}</strong> hurts it most.
			</p>
			<p class="hint">
				A bar near zero means the model hardly uses that feature for this label. Compare the two
				labels: the clock sets the power, but it does not change the delay.
			</p>
		</div>
		<div class="chart-side">
			<BarChart
				title="How much worse the {t.label.toLowerCase()} model gets when one feature is shuffled"
				summary="Each bar is the rise in the average miss, in {t.unit}, after shuffling that feature in the {test.length} test chips. Longer bars mean the model relies on that feature more."
				valueLabel="Rise in average miss ({t.unit})"
				bars={result.bars}
				decimals={t.decimals}
				highlight={[top.label]}
			/>
		</div>
	</div>
</div>

<style>
	.importance {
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
	.hint {
		color: var(--muted);
		font-size: var(--step--1);
	}
</style>
