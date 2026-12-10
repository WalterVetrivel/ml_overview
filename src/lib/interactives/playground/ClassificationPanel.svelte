<script lang="ts">
	import { untrack } from 'svelte';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import ConfusionMatrix from '#lib/components/charts/ConfusionMatrix.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import ChoiceGroup from '#lib/components/ui/ChoiceGroup.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import type { ModelWorker } from '#lib/client/ml-worker.ts';
	import { metrics } from '#lib/ml/index.ts';
	import {
		CHIP_FEATURES,
		type ClassificationModel,
		type ClassificationResult,
		type PredictResult,
		type ChipFeature
	} from '#lib/ml/playground.ts';
	import ReadMore from '#lib/components/ui/ReadMore.svelte';
	import { FIELDS, middle, readSeed, SEED, withUnit } from './fields.ts';
	import TrainBar from './TrainBar.svelte';

	/** Classification: predict whether a chip passes or fails its timing test. */
	let { worker }: { worker: ModelWorker | null } = $props();

	const featureOptions = CHIP_FEATURES.map((f) => ({ value: f, label: FIELDS[f].label }));
	const modelOptions: { value: ClassificationModel; label: string }[] = [
		{ value: 'logistic', label: 'Logistic regression' },
		{ value: 'tree', label: 'Decision tree' },
		{ value: 'knn', label: 'K-nearest neighbours' }
	];
	const START: ChipFeature[] = ['clock_mhz', 'supply_voltage_v'];

	let features = $state<ChipFeature[]>([...START]);
	let model = $state<ClassificationModel>('logistic');
	let testPct = $state(20);
	let threshold = $state(0.5);
	let seed = $state(String(SEED));
	let seedInput = $state<HTMLInputElement>();
	let featuresBox = $state<HTMLElement>();

	let busy = $state(false);
	let featureError = $state('');
	let seedError = $state('');
	let error = $state('');
	let changed = $state(false);
	let result = $state<ClassificationResult | null>(null);
	let used = $state<{ features: ChipFeature[]; model: ClassificationModel } | null>(null);

	let whatIf = $state<Record<string, number>>(
		Object.fromEntries(CHIP_FEATURES.map((f) => [f, middle(f)]))
	);
	let chance = $state<number | null>(null);

	async function train() {
		featureError = features.length ? '' : 'Choose at least one feature.';
		const s = readSeed(seed);
		seedError = typeof s === 'string' ? s : '';
		if (featureError) return featuresBox?.querySelector('input')?.focus();
		if (typeof s === 'string') return seedInput?.focus();
		if (!worker) return;
		busy = true;
		error = '';
		const settings = { features: [...features], model };
		try {
			const r = await worker.run<ClassificationResult>({
				kind: 'classification',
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
		features = [...START];
		model = 'logistic';
		testPct = 20;
		threshold = 0.5;
		seed = String(SEED);
		featureError = seedError = '';
		void train();
	}

	$effect(() => {
		if (worker && !result) untrack(() => void train());
	});

	$effect(() => {
		if (!worker || !used) return;
		const row = used.features.map((f) => whatIf[f]);
		worker
			.run<PredictResult>({ kind: 'predict', of: 'classification', row })
			.then((r) => {
				if (r) chance = r.value;
			})
			.catch(() => (chance = null));
	});

	let counts = $derived(result ? metrics.confusion(result.truth, result.proba, threshold) : null);
	let axes = $derived(used?.features.length === 2 ? used.features : null);
	let series = $derived(
		result && axes
			? [
					{
						name: 'Pass',
						slot: 0,
						points: result.points
							.filter((p) => !p.fail)
							.map((p) => ({ x: p.x, y: p.y, label: `${p.id}: Pass` }))
					},
					{
						name: 'Fail',
						slot: 1,
						points: result.points
							.filter((p) => p.fail)
							.map((p) => ({ x: p.x, y: p.y, label: `${p.id}: Fail` }))
					}
				]
			: []
	);
	const pct = (v: number) => `${Math.round(v * 100)} %`;
</script>

<div class="panel">
	<section class="card glass settings" aria-labelledby="cls-settings">
		<h3 id="cls-settings">Settings</h3>
		<p class="hint">The label is the chip test result: pass or fail.</p>
		<div bind:this={featuresBox}>
			<ChoiceGroup
				legend="Features the model can use"
				hint="Choose exactly two to see the model's decision regions."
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

	<section class={['card glass results', busy && 'busy']} aria-labelledby="cls-results">
		<h3 id="cls-results">Results on the test set</h3>
		<p role="status" class="status">
			{#if result && used}
				Trained on {result.trainSize} chips, tested on {result.truth.length}. {changed
					? 'You changed the settings: press Train to update.'
					: ''}
			{:else}
				Training the first model…
			{/if}
		</p>
		{#if result && counts}
			{#if axes && result.grid}
				{@const grid = result.grid}
				{@const fx = FIELDS[axes[0]]}
				{@const fy = FIELDS[axes[1]]}
				<XYChart
					title="Decision regions for {fx.label.toLowerCase()} and {fy.label.toLowerCase()}"
					summary="The shaded background shows what the model predicts at each point: orange areas are predicted to fail, blue areas to pass. Points are the {result
						.points.length} training chips."
					xLabel={fx.short}
					yLabel={fy.short}
					{series}
					xDomain={grid.x}
					yDomain={grid.y}
					decimals={fx.decimals}
				>
					{#snippet underlay(s: Scales)}
						{@const w = (s.right - s.left) / grid.size}
						{@const h = (s.bottom - s.top) / grid.size}
						<g class="regions" aria-hidden="true">
							{#each grid.proba as p, i (i)}
								<rect
									class={p >= threshold ? 'fail' : 'pass'}
									x={s.left + (i % grid.size) * w}
									y={s.bottom - (Math.floor(i / grid.size) + 1) * h}
									width={w + 0.5}
									height={h + 0.5}
								/>
							{/each}
						</g>
					{/snippet}
				</XYChart>
			{:else}
				<p class="hint">Choose exactly two features and train again to see the decision regions.</p>
			{/if}
			<Slider
				label="Threshold"
				bind:value={threshold}
				min={0.1}
				max={0.9}
				step={0.05}
				format={pct}
				description="A chip counts as a predicted failure when its chance of failing is at least this."
			/>
			<ConfusionMatrix
				caption="Results on {result.truth.length} test chips the model did not see"
				{counts}
				positive="Fail"
				negative="Pass"
			/>
			<Modal title="What do these numbers mean?" triggerClass="button button-secondary">
				{#snippet trigger()}What do these numbers mean?{/snippet}
				<p>
					Each test chip lands in one of four boxes. A true positive is a failed chip the model said
					would fail. A false positive is a false alarm: a good chip it said would fail. A false
					negative is a missed failure.
				</p>
				<p>
					Accuracy is how often the model is right. Precision is how often a "fail" warning is
					right. Recall is how many of the real failures it catches. A lower threshold catches more
					failures (higher recall) but gives more false alarms (lower precision).
				</p>
				<p>
					<ReadMore path="models/" section="classification" text="Read more about classification" />
				</p>
			</Modal>
		{/if}
	</section>

	{#if used}
		<section class="card glass" aria-labelledby="cls-whatif">
			<h3 id="cls-whatif">What if?</h3>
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
				{#if chance !== null}
					This chip is <strong>
						{chance >= threshold ? 'likely to fail' : 'likely to pass'}
					</strong>. Chance of failing: {pct(chance)}.
				{/if}
			</p>
		</section>
	{/if}
</div>

<style>
	.regions rect {
		stroke: none;
		pointer-events: none;
	}
	.regions .pass {
		fill: var(--data-1);
		opacity: 0.12;
	}
	.regions .fail {
		fill: var(--data-2);
		opacity: 0.2;
	}
</style>
