<script lang="ts">
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import Tabs from '#lib/components/ui/Tabs.svelte';
	import { createModelWorker, type ModelWorker } from '#lib/client/ml-worker.ts';
	import { pages } from '#lib/content/pages.ts';
	import ReadMore from '#lib/components/ui/ReadMore.svelte';
	import DatasetPanel from '#lib/interactives/playground/DatasetPanel.svelte';
	import type { DatasetId } from '#lib/interactives/playground/fields.ts';
	import RegressionPanel from '#lib/interactives/playground/RegressionPanel.svelte';
	import ClassificationPanel from '#lib/interactives/playground/ClassificationPanel.svelte';
	import ClusteringPanel from '#lib/interactives/playground/ClusteringPanel.svelte';
	import AnomalyPanel from '#lib/interactives/playground/AnomalyPanel.svelte';
	import '#lib/interactives/playground/playground.css';

	const link = pages[5];

	type Tab = { id: 'regression' | 'classification' | 'clustering' | 'anomaly'; label: string };
	const tabs: Tab[] = [
		{ id: 'regression', label: 'Regression' },
		{ id: 'classification', label: 'Classification' },
		{ id: 'clustering', label: 'Clustering' },
		{ id: 'anomaly', label: 'Anomaly' }
	];
	const datasetFor: Record<Tab['id'], DatasetId> = {
		regression: 'chips',
		classification: 'chips',
		clustering: 'nodes',
		anomaly: 'rail'
	};

	let tab = $state<Tab['id']>('regression');
	// Each kind of model uses its own dataset; the dataset names only show which one.
	let dataset = $derived<DatasetId>(datasetFor[tab]);
	let worker = $state<ModelWorker | null>(null);
	let workerError = $state('');
	// A tab's panel is built the first time it is opened, then kept, so its results stay.
	let opened = $state<Tab['id'][]>(['regression']);
	$effect(() => {
		if (!opened.includes(tab)) opened.push(tab);
	});

	// Start the worker in the browser only; prerendering has no workers.
	$effect(() => {
		try {
			const w = createModelWorker();
			worker = w;
			return () => w.terminate();
		} catch {
			workerError =
				'This browser could not start the models. Try an up-to-date version of Chrome, Edge, Firefox or Safari.';
		}
	});
</script>

<Page {link}>
	{#snippet lead()}
		<p>
			Train regression, classification, clustering and anomaly models on simulated data from chips
			and embedded systems. Everything runs in your browser, and nothing you do here is sent
			anywhere.
		</p>
	{/snippet}

	<Section id="try-it" title="Train a model">
		{#if workerError}
			<p class="error" role="alert">{workerError}</p>
		{/if}
		<div class="playground">
			<DatasetPanel {dataset} />
			<div class="tools">
				<Tabs label="Kind of model" {tabs} bind:selected={tab} sticky>
					{#snippet panel(t: Tab)}
						{#if !opened.includes(t.id)}
							<p class="hint">Open this tab to train a {t.label.toLowerCase()} model.</p>
						{:else if t.id === 'regression'}
							<RegressionPanel {worker} />
						{:else if t.id === 'classification'}
							<ClassificationPanel {worker} />
						{:else if t.id === 'clustering'}
							<ClusteringPanel {worker} />
						{:else}
							<AnomalyPanel {worker} />
						{/if}
					{/snippet}
				</Tabs>
			</div>
		</div>
	</Section>

	<Section id="how-it-works" title="How the playground works">
		<p>
			Each tab trains a small model in a background thread of your browser, so the page stays quick
			while it works. The models are written for this site and checked against scikit-learn, the
			Python library used in the labs.
		</p>
		<ul>
			<li>
				The data is split into a training set and a test set at random. The random seed fixes the
				split, so the same seed always gives the same results. Change it to see how much the results
				move with a different split.
			</li>
			<li>
				The numbers in each result come from the test set: rows the model never saw while training.
			</li>
			<li>
				All data is simulated. Read
				<ReadMore path="data/" section="splitting" text="why we split the data" /> and
				<ReadMore path="models/" section="how-models-learn" text="how a model learns" /> for the ideas
				behind each tab.
			</li>
		</ul>
	</Section>
</Page>

<style>
	.playground {
		display: grid;
		gap: var(--space-4);
		min-inline-size: 0;
		container: playground / inline-size;
	}
	.tools {
		min-inline-size: 0;
	}
	.hint {
		color: var(--muted);
	}
	.error {
		color: var(--danger);
		font-weight: 700;
	}
</style>
