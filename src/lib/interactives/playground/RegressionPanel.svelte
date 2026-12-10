<script lang="ts">
	import { untrack } from 'svelte';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import ChoiceGroup from '#lib/components/ui/ChoiceGroup.svelte';
	import MetricTile from '#lib/components/ui/MetricTile.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import type { ModelWorker } from '#lib/client/ml-worker.ts';
	import {
		CHIP_FEATURES,
		type PredictResult,
		type ChipFeature,
		type RegressionModel,
		type RegressionResult,
		type Target
	} from '#lib/ml/playground.ts';
	import ReadMore from '#lib/components/ui/ReadMore.svelte';
	import { FIELDS, middle, readSeed, SEED, withUnit } from './fields.ts';
	import TrainBar from './TrainBar.svelte';

	/** Regression: predict power or delay from the chip's operating settings. */
	let { worker }: { worker: ModelWorker | null } = $props();

	const featureOptions = CHIP_FEATURES.map((f) => ({ value: f, label: FIELDS[f].label }));
	const targetOptions: { value: Target; label: string }[] = [
		{ value: 'power_mw', label: 'Power' },
		{ value: 'delay_ns', label: 'Path delay' }
	];
	const modelOptions: { value: RegressionModel; label: string }[] = [
		{ value: 'linear', label: 'Linear regression' },
		{ value: 'tree', label: 'Decision tree' },
		{ value: 'knn', label: 'K-nearest neighbours' }
	];

	let target = $state<Target>('power_mw');
	let features = $state<ChipFeature[]>([...CHIP_FEATURES]);
	let model = $state<RegressionModel>('linear');
	let testPct = $state(20);
	let seed = $state(String(SEED));
	let seedInput = $state<HTMLInputElement>();
	let featuresBox = $state<HTMLElement>();

	let busy = $state(false);
	let featureError = $state('');
	let seedError = $state('');
	let error = $state('');
	let changed = $state(false);
	let result = $state<RegressionResult | null>(null);
	let used = $state<{ target: Target; features: ChipFeature[]; model: RegressionModel } | null>(
		null
	);

	let whatIf = $state<Record<string, number>>(
		Object.fromEntries(CHIP_FEATURES.map((f) => [f, middle(f)]))
	);
	let prediction = $state<number | null>(null);

	async function train() {
		featureError = features.length ? '' : 'Choose at least one feature.';
		const s = readSeed(seed);
		seedError = typeof s === 'string' ? s : '';
		if (featureError) return featuresBox?.querySelector('input')?.focus();
		if (typeof s === 'string') return seedInput?.focus();
		if (!worker) return;
		busy = true;
		error = '';
		const settings = { target, features: [...features], model };
		try {
			const r = await worker.run<RegressionResult>({
				kind: 'regression',
				...settings,
				testShare: testPct / 100,
				seed: s
			});
			if (!r) return;
			result = r;
			used = settings;
			changed = false;
		} catch (e) {
			error = e instanceof Error ? e.message : 'Training failed.';
		} finally {
			busy = false;
		}
	}

	function reset() {
		target = 'power_mw';
		features = [...CHIP_FEATURES];
		model = 'linear';
		testPct = 20;
		seed = String(SEED);
		featureError = seedError = '';
		void train();
	}

	// Train once with the starting settings when the worker is ready.
	$effect(() => {
		if (worker && !result) untrack(() => void train());
	});

	// Ask the trained model about the "what if" chip whenever a slider moves.
	$effect(() => {
		if (!worker || !used) return;
		const row = used.features.map((f) => whatIf[f]);
		worker
			.run<PredictResult>({ kind: 'predict', of: 'regression', row })
			.then((r) => {
				if (r) prediction = r.value;
			})
			.catch(() => (prediction = null));
	});

	let t = $derived(used ? FIELDS[used.target] : FIELDS[target]);
	let series = $derived(
		result
			? [
					{
						name: 'Test chips',
						points: result.actual.map((a, i) => ({
							x: a,
							y: result!.predicted[i],
							label: result!.ids[i]
						}))
					}
				]
			: []
	);
	const fmt = (v: number) => v.toFixed(t.decimals + 1);
</script>

<div class="panel">
	<section class="card glass settings" aria-labelledby="reg-settings">
		<h3 id="reg-settings">Settings</h3>
		<ChoiceGroup
			legend="What to predict (the label)"
			options={targetOptions}
			bind:value={target}
			onchange={() => (changed = true)}
		/>
		<div bind:this={featuresBox}>
			<ChoiceGroup
				legend="Features the model can use"
				options={featureOptions}
				bind:value={features}
				multiple
				error={featureError}
				onchange={() => {
					changed = true;
					if (features.length) featureError = '';
				}}
			/>
		</div>
		<ChoiceGroup
			legend="Model"
			options={modelOptions}
			bind:value={model}
			onchange={() => (changed = true)}
		/>
		<Slider
			label="Test set"
			bind:value={testPct}
			min={10}
			max={40}
			step={5}
			format={(v) => `${v} % of chips`}
			description="Chips kept aside to check the model. It never trains on these."
		/>
		<TrainBar bind:seed bind:seedInput {seedError} {busy} ontrain={train} onreset={reset} />
		{#if error}<p class="error">{error}</p>{/if}
	</section>

	<section class={['card glass results', busy && 'busy']} aria-labelledby="reg-results">
		<h3 id="reg-results">Results on the test set</h3>
		<p role="status" class="status">
			{#if result && used}
				Trained on {result.trainSize} chips, tested on {result.actual.length}. {changed
					? 'You changed the settings: press Train to update.'
					: ''}
			{:else}
				Training the first model…
			{/if}
		</p>
		{#if result && used}
			<XYChart
				title="Predicted and real {t.label.toLowerCase()} of {result.actual.length} test chips"
				summary="Each point is one test chip. Points on the dashed line are perfect predictions; the further a point is from the line, the bigger the miss."
				xLabel="Real {t.short}"
				yLabel="Predicted {t.short}"
				{series}
				lines={[{ name: 'Perfect prediction', from: [t.min, t.min], to: [t.max, t.max] }]}
				xDomain={[t.min, t.max]}
				yDomain={[t.min, t.max]}
			/>
			<dl class="tiles">
				<MetricTile
					name="MAE"
					value={fmt(result.mae)}
					unit={t.unit}
					meaning="On average the prediction misses by {fmt(
						result.mae
					)} {t.unit}. Always guessing the average would miss by {fmt(
						result.baselineMae
					)} {t.unit}."
				>
					{#snippet more()}
						<p>
							MAE means mean absolute error. For each test chip, take the gap between the real value
							and the prediction, ignore the sign, and average the gaps. Smaller is better, and it
							is in the same unit as the label.
						</p>
						<p>
							<ReadMore path="models/" section="regression" text="Read more about regression" />
						</p>
					{/snippet}
				</MetricTile>
				<MetricTile
					name="RMSE"
					value={fmt(result.rmse)}
					unit={t.unit}
					meaning="Like MAE, but big misses count more."
				>
					{#snippet more()}
						<p>
							RMSE means root mean squared error. Square each gap, average them, then take the
							square root. Squaring makes one big miss count more than several small ones, so RMSE
							is always at least as big as MAE.
						</p>
						<p>
							<ReadMore path="models/" section="regression" text="Read more about regression" />
						</p>
					{/snippet}
				</MetricTile>
				<MetricTile
					name="R²"
					value={result.r2.toFixed(2)}
					meaning="1 is perfect. 0 is no better than always guessing the average."
				>
					{#snippet more()}
						<p>
							R² (R squared) says how much of the spread in {t.label.toLowerCase()} the model explains.
							An R² of 0.8 means it explains 80 % of the spread. It can be below 0 when the model is worse
							than always guessing the average.
						</p>
						<p>
							<ReadMore path="models/" section="regression" text="Read more about regression" />
						</p>
					{/snippet}
				</MetricTile>
			</dl>
		{/if}
	</section>

	{#if used}
		<section class="card glass" aria-labelledby="reg-whatif">
			<h3 id="reg-whatif">What if?</h3>
			<p class="hint">Move the sliders to describe a new chip. The model predicts at once.</p>
			<div class="sliders">
				{#each used.features as f (f)}
					{@const info = FIELDS[f]}
					<Slider
						label={info.label}
						bind:value={whatIf[f]}
						min={info.min}
						max={info.max}
						step={info.step}
						format={(v: number) => withUnit(f, v)}
					/>
				{/each}
			</div>
			<p class="answer" aria-live="polite">
				{#if prediction !== null}
					Predicted {t.label.toLowerCase()}:
					<strong>{prediction.toFixed(t.decimals)} {t.unit}</strong>
				{/if}
			</p>
		</section>
	{/if}
</div>
