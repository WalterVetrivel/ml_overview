<script lang="ts">
	import Info from '@lucide/svelte/icons/info';
	import Brain from '@lucide/svelte/icons/brain';
	import Database from '@lucide/svelte/icons/database';
	import Cpu from '@lucide/svelte/icons/cpu';
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import Toggletip from '#lib/components/ui/Toggletip.svelte';
	import GlossaryTerm from '#lib/components/ui/GlossaryTerm.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Callout from '#lib/components/ui/Callout.svelte';
	import ExamplePair from '#lib/components/ui/ExamplePair.svelte';
	import Toggle from '#lib/components/ui/Toggle.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import Tabs from '#lib/components/ui/Tabs.svelte';
	import Quiz from '#lib/components/ui/Quiz.svelte';
	import QuizSet from '#lib/components/ui/QuizSet.svelte';
	import Term from '#lib/components/ui/Term.svelte';
	import ChoiceGroup from '#lib/components/ui/ChoiceGroup.svelte';
	import NumberField from '#lib/components/ui/NumberField.svelte';
	import MetricTile from '#lib/components/ui/MetricTile.svelte';
	import ReadMore from '#lib/components/ui/ReadMore.svelte';
	import ExternalLink from '#lib/components/ui/ExternalLink.svelte';
	import TrainBar from '#lib/interactives/playground/TrainBar.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import AiRings from '#lib/interactives/AiRings.svelte';
	import ProgramVsMl from '#lib/interactives/ProgramVsMl.svelte';
	import WorkflowLoop from '#lib/interactives/WorkflowLoop.svelte';
	import ApplicationFilter from '#lib/interactives/ApplicationFilter.svelte';
	import CleanTheLog from '#lib/interactives/CleanTheLog.svelte';
	import FeatureLabelPicker from '#lib/interactives/FeatureLabelPicker.svelte';
	import SurvivorPlane from '#lib/interactives/SurvivorPlane.svelte';
	import SplitGrid from '#lib/interactives/SplitGrid.svelte';
	import FitTheLine from '#lib/interactives/FitTheLine.svelte';
	import ClassifyAChip from '#lib/interactives/ClassifyAChip.svelte';
	import KMeansStepper from '#lib/interactives/KMeansStepper.svelte';
	import AnomalySlider from '#lib/interactives/AnomalySlider.svelte';
	import FitDegree from '#lib/interactives/FitDegree.svelte';
	import ThresholdCost from '#lib/interactives/ThresholdCost.svelte';
	import FeatureImportance from '#lib/interactives/FeatureImportance.svelte';
	import ConfusionMatrix from '#lib/components/charts/ConfusionMatrix.svelte';
	import type { QuizQuestion } from '#lib/content/quizzes.ts';
	import DataTable from '#lib/components/ui/DataTable.svelte';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import BarChart from '#lib/components/charts/BarChart.svelte';
	import ChipIllustration from '#lib/components/illustrations/ChipIllustration.svelte';
	import DataToModelIllustration from '#lib/components/illustrations/DataToModelIllustration.svelte';
	import AlgorithmIllustration from '#lib/components/illustrations/AlgorithmIllustration.svelte';
	import { algorithms } from '#lib/content/algorithms.ts';
	import { pageHref } from '#lib/paths.ts';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import KeyPoints from '#lib/components/ui/KeyPoints.svelte';
	import TaskTag from '#lib/components/ui/TaskTag.svelte';
	import Toast from '#lib/components/ui/Toast.svelte';
	import ChildLearningIllustration from '#lib/components/illustrations/ChildLearningIllustration.svelte';
	import DisplaySettings from '#lib/components/shell/DisplaySettings.svelte';
	import SiteCredits from '#lib/components/shell/SiteCredits.svelte';

	const link = {
		path: 'styleguide/' as const,
		title: 'Style guide',
		description: 'Every component of the site in all its states, for review.'
	};

	const sections = [
		{ id: 'colours', title: 'Colours' },
		{ id: 'type', title: 'Text styles' },
		{ id: 'shell', title: 'Site frame' },
		{ id: 'buttons', title: 'Buttons' },
		{ id: 'cards', title: 'Cards' },
		{ id: 'extra-info', title: 'Tooltips and pop-ups' },
		{ id: 'task-tags', title: 'Task tags' },
		{ id: 'toast', title: 'Toast' },
		{ id: 'notes', title: 'Notes and comparisons' },
		{ id: 'controls', title: 'Controls' },
		{ id: 'tabs', title: 'Tabs' },
		{ id: 'quiz', title: 'Quiz' },
		{ id: 'tables', title: 'Tables' },
		{ id: 'charts', title: 'Charts' },
		{ id: 'illustrations', title: 'Illustrations' },
		{ id: 'interactives', title: 'Interactive examples' }
	];

	const demoQuiz: QuizQuestion[] = [
		{
			id: 'styleguide-set-1',
			question: 'Which of these is a label?',
			section: 'tables',
			options: [
				{
					text: 'The measured power of each chip',
					correct: true,
					explain: 'It is the answer we want to predict.'
				},
				{ text: 'The clock frequency', explain: 'This is an input, called a feature.' }
			]
		},
		{
			id: 'styleguide-set-2',
			question: 'Grouping sensor nodes with no answers is which type of learning?',
			options: [
				{
					text: 'Unsupervised',
					correct: true,
					explain: 'There are no answers, so it is unsupervised.'
				},
				{ text: 'Supervised', explain: 'Supervised learning needs answers (labels).' }
			]
		}
	];

	const swatches = [
		'ink-strong',
		'ink',
		'muted',
		'primary',
		'accent',
		'accent-text',
		'data-1',
		'data-2',
		'data-3',
		'data-4',
		'success',
		'danger'
	];

	let notify = $state(true);
	let voltage = $state(1);
	let clock = $state(600);

	const tabs = [
		{ id: 'regression', label: 'Regression' },
		{ id: 'classification', label: 'Classification' },
		{ id: 'clustering', label: 'Clustering' }
	];

	type ChipRow = {
		id: string;
		volts: number;
		clock: number;
		temp: number | null;
		result: string;
	};
	const rows: ChipRow[] = [
		{ id: 'C-001', volts: 1.11, clock: 650, temp: 25, result: 'Pass' },
		{ id: 'C-002', volts: 0.85, clock: 900, temp: 55, result: 'Fail' },
		{ id: 'C-003', volts: 1.08, clock: 300, temp: null, result: 'Pass' },
		{ id: 'C-004', volts: 0.98, clock: 750, temp: 28, result: 'Pass' }
	];

	const power = [
		{ x: 10, y: 120 },
		{ x: 15, y: 165 },
		{ x: 20, y: 205 },
		{ x: 25, y: 250 },
		{ x: 30, y: 300 },
		{ x: 40, y: 390 },
		{ x: 50, y: 480 },
		{ x: 60, y: 575 }
	];
	const at1v = power.map((p) => ({ x: p.x, y: p.y }));
	const at09v = power.map((p) => ({ x: p.x, y: p.y * 0.8 + 5 }));
	const at08v = power.map((p) => ({ x: p.x, y: p.y * 0.64 + 5 }));

	// Playground controls (phase 6)
	let corner = $state('typical');
	let picked = $state<string[]>(['clock', 'activity']);
	let pickedNone = $state<string[]>([]);
	let seedOk = $state('42');
	let seedBad = $state('4.2');

	// Toast demo: each press shows a new message.
	let toastCount = $state(0);
	let toastMessage = $derived(
		toastCount === 0 ? '' : `Removed 1 empty row. 11 rows left. (message ${toastCount})`
	);
</script>

<Page {link} {sections} noindex>
	{#snippet lead()}
		<p>
			Every part of the site in one place, in both colour themes. This page is not in the menu and
			search engines do not list it.
		</p>
	{/snippet}

	<Section id="colours" title="Colours">
		<p>Colours from the slide deck. Each one has a light and a dark version.</p>
		<ul class="swatches">
			{#each swatches as name (name)}
				<li><span class="swatch sw-{name}"></span><code>--{name}</code></li>
			{/each}
		</ul>
	</Section>

	<Section id="type" title="Text styles">
		<div class="prose">
			<h3>Heading level 3 in Poppins</h3>
			<p>
				Body text uses Nunito at 16 pixels with relaxed line spacing, so long passages stay easy to
				read. Links look <a href="#type">like this</a>, and <strong>bold text</strong> stands out.
				Code looks like <code>model.fit(X, y)</code>.
			</p>
			<h4>Heading level 4</h4>
			<ul>
				<li>Lists have clear spacing.</li>
				<li>Each item has room to breathe.</li>
			</ul>
		</div>
	</Section>

	<Section id="shell" title="Site frame">
		<p>
			The top bar holds the page links (on wide screens), a button that folds the left menu, and two
			toggles: dark theme and reduce motion. Here are the toggles on their own:
		</p>
		<div class="cluster"><DisplaySettings /></div>
		<h3>Credits at the bottom of the left menu</h3>
		<div class="credits-demo glass"><SiteCredits /></div>
	</Section>

	<Section id="buttons" title="Buttons">
		<div class="cluster">
			<Button>Train the model</Button>
			<Button variant="secondary">Reset</Button>
			<Button variant="ghost">Skip</Button>
			<Button size="small">Small</Button>
			<Button disabled>Disabled</Button>
			<IconButton label="Shuffle the data" icon={Sparkles} />
		</div>
		<div class="cluster">
			<LinkButton href={pageHref('playground/')}>Open the playground</LinkButton>
			<LinkButton href={pageHref('what-is-ml/')} icon={ArrowRight}>With an icon</LinkButton>
			<LinkButton
				href="https://scikit-learn.org/stable/"
				variant="secondary"
				external
				target="_blank"
			>
				scikit-learn docs
			</LinkButton>
		</div>
	</Section>

	<Section id="cards" title="Cards">
		<div class="grid-auto">
			<GlassCard title="What is ML?" icon={Brain} href={pageHref('what-is-ml/')} tone="primary">
				<p>A card that links to a page. The whole card is clickable.</p>
			</GlassCard>
			<GlassCard title="Data for ML" icon={Database}>
				<p>A plain card with an icon.</p>
			</GlassCard>
			<GlassCard title="Coloured icon, compact" icon={Database} iconTone="green" compact>
				<p>A smaller card for rows of three. Icons come in navy, sky, green, orange and purple.</p>
			</GlassCard>
			<GlassCard title="In engineering" icon={Cpu} tone="accent">
				<p>A card with the accent edge.</p>
				{#snippet footer()}
					<Button size="small" variant="secondary">An action</Button>
				{/snippet}
			</GlassCard>
		</div>
	</Section>

	<Section id="extra-info" title="Tooltips and pop-ups">
		<p>
			A <GlossaryTerm term="feature">
				One input column that the model learns from, such as clock frequency.
			</GlossaryTerm> is shown with a dotted line. Hover, focus or tap it to read the meaning.
		</p>
		<p>
			<code>Term</code> takes the meaning from the glossary: <Term id="label" />, or with other
			words, <Term id="feature" text="features" />.
		</p>
		<p>
			Small "i" buttons add a short note
			<Toggletip label="More about switching activity">
				Switching activity is the share of clock cycles in which a signal changes, often 10 to 50 %.
			</Toggletip>
			next to a word.
		</p>
		<div class="cluster">
			<Modal title="How a model learns">
				{#snippet trigger()}Read more in a pop-up{/snippet}
				<p>
					The model looks at many past chip tests. For each one it knows the settings and the
					result. It finds the pattern that links them.
				</p>
				<p>Press Escape, click outside, or use the close button to go back.</p>
			</Modal>
			<Modal title="With the body on a panel" panel>
				{#snippet trigger()}Pop-up with a panel{/snippet}
				<p>The body sits on a white panel, inset from the edges of the pop-up.</p>
			</Modal>
			<Modal
				title="With a picture above the title"
				triggerClass="icon-button"
				triggerLabel="Open a pop-up with a picture"
				triggerTip="Learn more"
			>
				{#snippet trigger()}<Info aria-hidden="true" size={18} />{/snippet}
				{#snippet media()}<AlgorithmIllustration id="knn" label={algorithms[5].picture} />{/snippet}
				<p>An icon button with a tooltip opens this. The picture sits on its own panel.</p>
			</Modal>
		</div>
		<h3>Links</h3>
		<p>
			<ReadMore path="models/" section="regression" text="A link to a section of another page" />.
			<ExternalLink href="https://scikit-learn.org/stable/user_guide.html">
				A link to another site
			</ExternalLink>
			opens in a new tab.
		</p>
	</Section>

	<Section id="task-tags" title="Task tags">
		<p>
			Each kind of ML task has its own colour. The name is always shown, so colour is not the only
			cue.
		</p>
		<div class="cluster">
			<TaskTag type="classification" />
			<TaskTag type="regression" />
			<TaskTag type="clustering" />
			<TaskTag type="anomaly" />
			<TaskTag type="generative" />
		</div>
	</Section>

	<Section id="toast" title="Toast">
		<p>A short message at the bottom of the screen that hides itself after five seconds.</p>
		<div class="cluster">
			<Button variant="secondary" onclick={() => toastCount++}>Show a toast</Button>
		</div>
		<Toast message={toastMessage} />
	</Section>

	<Section id="notes" title="Notes and comparisons">
		<Callout>A note gives extra detail that is useful but not required.</Callout>
		<Callout kind="tip">A tip suggests a better way to do something.</Callout>
		<Callout kind="warning">A warning points out a common mistake.</Callout>
		<Callout kind="engineering">This box links an idea to electronics and hardware.</Callout>
		<ExamplePair leftTitle="Traditional program" rightTitle="Machine learning">
			{#snippet left()}
				<p>You write the rules. The computer applies them to data.</p>
			{/snippet}
			{#snippet right()}
				<p>You give examples. The computer finds the rules.</p>
			{/snippet}
		</ExamplePair>
	</Section>

	<Section id="controls" title="Controls">
		<div class="controls glass">
			<Toggle label="Show the trend line" bind:checked={notify} />
			<Slider
				label="Supply voltage"
				min={0.8}
				max={1.2}
				step={0.01}
				bind:value={voltage}
				format={(v: number) => `${v.toFixed(2)} V`}
				description="Core supplies of modern chips are often between 0.8 and 1.2 V."
			/>
			<Slider
				label="Clock frequency"
				min={200}
				max={900}
				step={50}
				bind:value={clock}
				format={(v) => `${v} MHz`}
			/>
		</div>
		<h3>Choices, number fields and the train bar</h3>
		<div class="controls glass">
			<ChoiceGroup
				legend="Process corner"
				options={[
					{ value: 'typical', label: 'Typical' },
					{ value: 'fast', label: 'Fast' },
					{ value: 'slow', label: 'Slow', disabled: true }
				]}
				bind:value={corner}
			/>
			<ChoiceGroup
				legend="Features"
				hint="Pick any number."
				options={[
					{ value: 'clock', label: 'Clock frequency' },
					{ value: 'activity', label: 'Switching activity' },
					{ value: 'volts', label: 'Supply voltage' }
				]}
				bind:value={picked}
				multiple
			/>
			<ChoiceGroup
				legend="Features (error state)"
				options={[
					{ value: 'clock', label: 'Clock frequency' },
					{ value: 'activity', label: 'Switching activity' }
				]}
				bind:value={pickedNone}
				multiple
				error="Choose at least one feature."
			/>
			<NumberField label="Random seed" bind:value={seedOk} hint="A whole number." />
			<NumberField
				label="Random seed (error state)"
				bind:value={seedBad}
				error="Enter a whole number from 0 to 999999."
			/>
			<TrainBar seed="42" busy={false} ontrain={() => {}} onreset={() => {}} />
			<TrainBar seed="42" busy ontrain={() => {}} onreset={() => {}} />
		</div>
	</Section>

	<Section id="tabs" title="Tabs">
		<Tabs label="Types of learning" {tabs}>
			{#snippet panel(tab: { id: string; label: string })}
				{#if tab.id === 'regression'}
					<p>Regression predicts a number, such as the power a chip uses.</p>
				{:else if tab.id === 'classification'}
					<p>Classification predicts a group, such as pass or fail.</p>
				{:else}
					<p>Clustering finds groups in data that has no labels.</p>
				{/if}
			{/snippet}
		</Tabs>
	</Section>

	<Section id="quiz" title="Quiz">
		<Quiz
			id="styleguide-demo"
			question="A model predicts the power a chip uses, in mW. What kind of task is this?"
			options={[
				{
					text: 'Regression',
					correct: true,
					explain: 'Power is a number, so this is regression.'
				},
				{
					text: 'Classification',
					explain: 'Classification predicts a group. Power is a number.'
				},
				{ text: 'Clustering', explain: 'Clustering has no target to predict. Here we have one.' }
			]}
		/>
		<h3>Key points before a quiz</h3>
		<KeyPoints
			points={['A model learns patterns from examples.', 'Keep the test set unseen until the end.']}
		/>
		<h3>A set of questions in one card, with a score</h3>
		<QuizSet questions={demoQuiz} sectionTitles={{ tables: 'Tables' }} />
	</Section>

	<Section id="tables" title="Tables">
		<DataTable
			caption="Four sample chips (one has a missing value)"
			columns={[
				{ key: 'id', label: 'Chip' },
				{ key: 'volts', label: 'Voltage (V)', numeric: true },
				{ key: 'clock', label: 'Clock (MHz)', numeric: true },
				{ key: 'temp', label: 'Temp. (°C)', numeric: true },
				{ key: 'result', label: 'Result' }
			]}
			{rows}
			highlight={(row: ChipRow) => row.temp === null}
		/>
	</Section>

	<Section id="charts" title="Charts">
		<XYChart
			title="Switching activity and power at three voltages"
			summary="Power rises with activity at every voltage. 1.0 V uses the most power."
			xLabel="Switching activity (%)"
			yLabel="Power (mW)"
			series={[
				{ name: '1.0 V', points: at1v },
				{ name: '0.9 V', points: at09v },
				{ name: '0.8 V', points: at08v }
			]}
			lines={[{ name: 'Trend (1.0 V)', from: [10, 120], to: [60, 575] }]}
		/>
		<XYChart
			title="Chip temperature after power-on"
			summary="The temperature settles near 65 °C after about two minutes."
			xLabel="Time (min)"
			yLabel="Temperature (°C)"
			kind="line"
			yDomain={[40, 70]}
			series={[
				{
					name: 'Die',
					points: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((t) => ({
						x: t,
						y: 65 - 18 * Math.exp(-t) + (t % 2 ? 0.6 : -0.4)
					}))
				}
			]}
		/>
		<BarChart
			title="Failed chips by cause"
			summary="Timing failures cause the most rejects in this simulated data."
			valueLabel="Failed chips"
			decimals={0}
			highlight={['Timing']}
			bars={[
				{ label: 'Timing', value: 18 },
				{ label: 'Leakage', value: 11 },
				{ label: 'Stuck-at fault', value: 7 },
				{ label: 'Open contact', value: 4 }
			]}
		/>
		<ConfusionMatrix
			caption="Confusion matrix (illustrative)"
			counts={{ tp: 15, fn: 5, fp: 8, tn: 72 }}
			positive="Disease"
			negative="Healthy"
		/>
		<h3>Metric tiles</h3>
		<dl class="tiles">
			<MetricTile
				name="MAE"
				value="30"
				unit="mW"
				meaning="On average the prediction misses by 30 mW."
			>
				{#snippet more()}
					<p>The average size of a miss, in the same unit as the label.</p>
					<p><ReadMore path="models/" section="regression" text="Read more about regression" /></p>
				{/snippet}
			</MetricTile>
			<MetricTile name="R²" value="0.82" meaning="1 is perfect. 0 is no better than the average." />
		</dl>
		<h3>Shaded regions under a chart</h3>
		<XYChart
			title="Two regions (illustrative)"
			summary="The left half is shaded blue and the right half orange, under the points."
			xLabel="Clock (MHz)"
			yLabel="Temperature (°C)"
			series={[
				{
					name: 'Chips',
					points: [
						{ x: 300, y: 40 },
						{ x: 500, y: 60 },
						{ x: 800, y: 90 }
					]
				}
			]}
			xDomain={[200, 900]}
			yDomain={[25, 105]}
			decimals={0}
		>
			{#snippet underlay(s: Scales)}
				<g aria-hidden="true">
					<rect
						class="region-pass"
						x={s.left}
						y={s.top}
						width={s.x(600) - s.left}
						height={s.bottom - s.top}
					/>
					<rect
						class="region-fail"
						x={s.x(600)}
						y={s.top}
						width={s.right - s.x(600)}
						height={s.bottom - s.top}
					/>
				</g>
			{/snippet}
		</XYChart>
	</Section>

	<Section id="illustrations" title="Illustrations">
		<div class="illustrations">
			<GlassCard>
				<ChipIllustration label="A microchip with a small neural network on its die" />
			</GlassCard>
			<GlassCard>
				<DataToModelIllustration label="Data goes into a model, and a prediction comes out" />
			</GlassCard>
			<GlassCard>
				<ChildLearningIllustration />
			</GlassCard>
		</div>
		<h3>Algorithms (opened from the info button on each algorithm card)</h3>
		<div class="illustrations">
			{#each algorithms as a (a.id)}
				<GlassCard title={a.name} level={4}>
					<AlgorithmIllustration id={a.id} label={a.picture} />
				</GlassCard>
			{/each}
		</div>
	</Section>

	<Section id="interactives" title="Interactive examples">
		<h3>AI rings</h3>
		<AiRings />
		<h3>Program and ML comparison</h3>
		<ProgramVsMl />
		<h3>Workflow loop (an accordion when narrow)</h3>
		<WorkflowLoop />
		<h3>Application filter</h3>
		<ApplicationFilter />
		<h3>Clean the chip test log</h3>
		<CleanTheLog />
		<h3>Feature and label picker</h3>
		<FeatureLabelPicker />
		<h3>Survivor plane</h3>
		<SurvivorPlane />
		<h3>Train and test split</h3>
		<SplitGrid />
		<h3>Fit the line</h3>
		<FitTheLine />
		<h3>Classify a chip</h3>
		<ClassifyAChip />
		<h3>K-means stepper</h3>
		<KMeansStepper />
		<h3>Anomaly slider</h3>
		<AnomalySlider />
		<h3>Underfitting and overfitting</h3>
		<FitDegree />
		<h3>Threshold and cost</h3>
		<ThresholdCost />
		<h3>Permutation importance</h3>
		<FeatureImportance />
	</Section>
</Page>

<style>
	.credits-demo {
		max-inline-size: 15rem;
		padding: var(--space-3);
	}
	.tiles {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
	}
	.region-pass {
		fill: var(--data-1);
		opacity: 0.12;
	}
	.region-fail {
		fill: var(--data-2);
		opacity: 0.2;
	}
	.swatches {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.swatches li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--step--1);
	}
	.swatch {
		inline-size: 2rem;
		block-size: 2rem;
		border-radius: var(--radius);
		border: 1px solid var(--line);
	}
	.sw-ink-strong {
		background: var(--ink-strong);
	}
	.sw-ink {
		background: var(--ink);
	}
	.sw-muted {
		background: var(--muted);
	}
	.sw-primary {
		background: var(--primary);
	}
	.sw-accent {
		background: var(--accent);
	}
	.sw-accent-text {
		background: var(--accent-text);
	}
	.sw-data-1 {
		background: var(--data-1);
	}
	.sw-data-2 {
		background: var(--data-2);
	}
	.sw-data-3 {
		background: var(--data-3);
	}
	.sw-data-4 {
		background: var(--data-4);
	}
	.sw-success {
		background: var(--success);
	}
	.sw-danger {
		background: var(--danger);
	}
	.controls {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-5);
	}
	.illustrations {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: var(--space-4);
	}
	.illustrations :global(svg) {
		margin-inline: auto;
	}
</style>
