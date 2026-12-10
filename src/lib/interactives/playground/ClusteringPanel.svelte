<script lang="ts">
	import { untrack } from 'svelte';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import ChoiceGroup from '#lib/components/ui/ChoiceGroup.svelte';
	import DataTable from '#lib/components/ui/DataTable.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { ModelWorker } from '#lib/client/ml-worker.ts';
	import { cleanChips, sensorNodes } from '#lib/data/datasets.ts';
	import {
		NODE_FEATURES,
		CHIP_FEATURES,
		type ClusterDataset,
		type ClusteringResult
	} from '#lib/ml/playground.ts';
	import ReadMore from '#lib/components/ui/ReadMore.svelte';
	import { FIELDS, NODE_FIELDS, readSeed, SEED } from './fields.ts';
	import TrainBar from './TrainBar.svelte';

	/** Clustering: K-means finds groups of similar sensor nodes or chips, with no labels. */
	let { worker }: { worker: ModelWorker | null } = $props();

	const sources = {
		nodes: {
			rows: sensorNodes as Record<string, unknown>[],
			features: NODE_FEATURES,
			fields: NODE_FIELDS
		},
		chips: {
			rows: cleanChips() as Record<string, unknown>[],
			features: CHIP_FEATURES,
			fields: FIELDS
		}
	};
	const datasetOptions: { value: ClusterDataset; label: string }[] = [
		{ value: 'nodes', label: 'Sensor nodes (180)' },
		{ value: 'chips', label: 'Chip tests (287)' }
	];
	const kOptions = ['2', '3', '4'].map((k) => ({ value: k, label: k }));
	const START: Record<ClusterDataset, string[]> = {
		nodes: ['wakeups_per_hour', 'avg_current_ma'],
		chips: ['clock_mhz', 'activity_pct']
	};

	let dataset = $state<ClusterDataset>('nodes');
	let features = $state<string[]>([...START.nodes]);
	let k = $state('3');
	let seed = $state(String(SEED));
	let seedInput = $state<HTMLInputElement>();
	let featuresBox = $state<HTMLElement>();

	let busy = $state(false);
	let featureError = $state('');
	let seedError = $state('');
	let error = $state('');
	let changed = $state(false);
	let result = $state<ClusteringResult | null>(null);
	let used = $state<{ dataset: ClusterDataset; features: string[]; k: number } | null>(null);

	let featureOptions = $derived(
		sources[dataset].features.map((f) => ({ value: f, label: sources[dataset].fields[f].label }))
	);

	function checkFeatures(): string {
		if (features.length < 2) return 'Choose two or three features.';
		if (features.length > 3) return 'Choose no more than three features.';
		return '';
	}

	async function train() {
		featureError = checkFeatures();
		const s = readSeed(seed);
		seedError = typeof s === 'string' ? s : '';
		if (featureError) return featuresBox?.querySelector('input')?.focus();
		if (typeof s === 'string') return seedInput?.focus();
		if (!worker) return;
		busy = true;
		error = '';
		const settings = { dataset, features: [...features], k: Number(k) };
		try {
			const r = await worker.run<ClusteringResult>({ kind: 'clustering', ...settings, seed: s });
			if (!r) return;
			result = r;
			used = settings;
			changed = false;
		} catch (e) {
			error = e instanceof Error ? e.message : 'Clustering failed.';
		} finally {
			busy = false;
		}
	}

	function reset() {
		dataset = 'nodes';
		features = [...START[dataset]];
		k = '3';
		seed = String(SEED);
		featureError = seedError = '';
		void train();
	}

	function changeDataset() {
		// Keep the chosen features the new dataset also has.
		const keep = features.filter((f) =>
			(sources[dataset].features as readonly string[]).includes(f)
		);
		features = keep.length >= 2 ? keep : [...START[dataset]];
		changed = true;
	}

	$effect(() => {
		if (worker && !result) untrack(() => void train());
	});

	const NAMES = ['Group A', 'Group B', 'Group C', 'Group D'];
	let source = $derived(used ? sources[used.dataset] : null);
	let series = $derived.by(() => {
		if (!result || !used || !source) return [];
		const [fx, fy] = used.features;
		const r = result;
		return NAMES.slice(0, used.k).map((name, c) => ({
			name,
			slot: c,
			points: source.rows
				.map((row, i) => ({ row, i }))
				.filter(({ i }) => r.labels[i] === c)
				.map(({ row }) => ({ x: Number(row[fx]), y: Number(row[fy]) }))
		}));
	});
	type Row = Record<string, string | number>;
	let tableRows = $derived<Row[]>(
		result && used
			? result.averages.map((avg, c) => ({
					group: NAMES[c],
					count: result!.sizes[c],
					...Object.fromEntries(
						used!.features.map((f, j) => [f, Number(avg[j].toFixed(NODE_FIELDS[f].decimals + 1))])
					)
				}))
			: []
	);
	let tableColumns = $derived<{ key: string; label: string; numeric?: boolean }[]>(
		used
			? [
					{ key: 'group', label: 'Group' },
					{ key: 'count', label: 'Rows', numeric: true },
					...used.features.map((f) => ({
						key: f,
						label: `Average ${NODE_FIELDS[f].short}`,
						numeric: true
					}))
				]
			: []
	);
</script>

<div class="panel">
	<section class="card glass settings" aria-labelledby="clu-settings">
		<h3 id="clu-settings">Settings</h3>
		<p class="hint">Clustering has no label. The model only looks at the features.</p>
		<ChoiceGroup
			legend="Dataset"
			options={datasetOptions}
			bind:value={dataset}
			onchange={changeDataset}
		/>
		<div bind:this={featuresBox}>
			<ChoiceGroup
				legend="Features to group by"
				hint="Choose two or three. The chart shows the first two."
				options={featureOptions}
				bind:value={features}
				multiple
				error={featureError}
				onchange={() => {
					changed = true;
					if (!checkFeatures()) featureError = '';
				}}
			/>
		</div>
		<ChoiceGroup
			legend="Number of groups (k)"
			options={kOptions}
			bind:value={k}
			onchange={() => (changed = true)}
		/>
		<TrainBar
			bind:seed
			bind:seedInput
			{seedError}
			{busy}
			action="Run K-means"
			ontrain={train}
			onreset={reset}
		/>
		{#if error}<p class="error">{error}</p>{/if}
	</section>

	<section class={['card glass results', busy && 'busy']} aria-labelledby="clu-results">
		<h3 id="clu-results">Groups found</h3>
		<p role="status" class="status">
			{#if result && used}
				K-means settled after {result.iterations}
				{result.iterations === 1 ? 'round' : 'rounds'}. {changed
					? 'You changed the settings: press Run K-means to update.'
					: ''}
			{:else}
				Finding the first groups…
			{/if}
		</p>
		{#if result && used && source}
			{@const fx = source.fields[used.features[0]]}
			{@const fy = source.fields[used.features[1]]}
			<XYChart
				title="{used.k} groups of {used.dataset === 'nodes' ? 'sensor nodes' : 'chips'}"
				summary="Each point is one row, coloured and shaped by its group. Crosses mark the middle of each group."
				xLabel={fx.short}
				yLabel={fy.short}
				{series}
				xDomain={[fx.min, fx.max]}
				yDomain={[fy.min, fy.max]}
				decimals={Math.max(fx.decimals, fy.decimals)}
			>
				{#snippet overlay(s: Scales)}
					<g class="centres" aria-hidden="true">
						{#each result!.averages as avg, c (c)}
							{@const cx = s.x(avg[0])}
							{@const cy = s.y(avg[1])}
							{@const d = `M${cx - 8},${cy - 8}L${cx + 8},${cy + 8}M${cx - 8},${cy + 8}L${cx + 8},${cy - 8}`}
							<path class="halo" {d} />
							<path {d} />
						{/each}
					</g>
				{/snippet}
			</XYChart>
			<DataTable caption="Average settings in each group" columns={tableColumns} rows={tableRows} />
			<Modal title="What does this mean?" triggerClass="button button-secondary">
				{#snippet trigger()}What does this mean?{/snippet}
				<p>
					K-means puts each row in the group with the nearest middle point, then moves each middle
					point to the average of its group, and repeats until nothing changes. The features are
					scaled first, so a big number such as data sent per hour does not count more than a small
					one such as current in mA.
				</p>
				<p>
					The groups have no names: you decide what they mean by reading the averages. For example,
					a group with high current and lots of data looks like camera nodes.
				</p>
				<p><ReadMore path="models/" section="clustering" text="Read more about clustering" /></p>
			</Modal>
		{/if}
	</section>
</div>

<style>
	.centres path {
		stroke: var(--ink-strong);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.centres .halo {
		stroke: var(--surface);
		stroke-width: 7;
	}
</style>
