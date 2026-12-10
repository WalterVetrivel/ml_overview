<script lang="ts">
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import ClipboardCheck from '@lucide/svelte/icons/clipboard-check';
	import Database from '@lucide/svelte/icons/database';
	import Cog from '@lucide/svelte/icons/cog';
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import Callout from '#lib/components/ui/Callout.svelte';
	import Term from '#lib/components/ui/Term.svelte';
	import QuizSet from '#lib/components/ui/QuizSet.svelte';
	import Info from '@lucide/svelte/icons/info';
	import Lightbulb from '@lucide/svelte/icons/lightbulb';
	import TaskTag from '#lib/components/ui/TaskTag.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import AlgorithmIllustration from '#lib/components/illustrations/AlgorithmIllustration.svelte';
	import { algorithms } from '#lib/content/algorithms.ts';
	import KeyPoints from '#lib/components/ui/KeyPoints.svelte';
	import ConfusionMatrix from '#lib/components/charts/ConfusionMatrix.svelte';
	import FitTheLine from '#lib/interactives/FitTheLine.svelte';
	import ClassifyAChip from '#lib/interactives/ClassifyAChip.svelte';
	import KMeansStepper from '#lib/interactives/KMeansStepper.svelte';
	import AnomalySlider from '#lib/interactives/AnomalySlider.svelte';
	import FitDegree from '#lib/interactives/FitDegree.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { modelsQuiz } from '#lib/content/quizzes.ts';

	const link = pages[3];
	const sections = [
		{ id: 'how-models-learn', title: 'How a model learns' },
		{ id: 'regression', title: 'Regression' },
		{ id: 'classification', title: 'Classification' },
		{ id: 'clustering', title: 'Clustering' },
		{ id: 'anomaly-detection', title: 'Anomaly detection' },
		{ id: 'fitting', title: 'Underfitting and overfitting' },
		{ id: 'algorithms', title: 'Common algorithms' },
		{ id: 'key-points', title: 'Key points', revise: true, icon: ListChecks },
		{ id: 'quiz', title: 'Quiz', revise: true, icon: ClipboardCheck }
	];
	const sectionTitles = Object.fromEntries(sections.map((s) => [s.id, s.title]));

	const houses = [
		{ house: 'A', actual: 60, predicted: 58 },
		{ house: 'B', actual: 75, predicted: 80 },
		{ house: 'C', actual: 50, predicted: 49 },
		{ house: 'D', actual: 90, predicted: 86 }
	];
</script>

<Page {link} {sections}>
	<Section id="how-models-learn" title="How a model learns">
		<p>
			Every <Term id="supervised-learning" text="supervised" /> model follows the same three steps. The
			examples below use a simulated chip test log.
		</p>
		<ol class="strip grid-3">
			<li>
				<GlassCard title="1. Train" icon={Database} iconTone="sky" compact>
					<p>The model sees past examples: the features and the right answers.</p>
				</GlassCard>
			</li>
			<li>
				<GlassCard title="2. Learn" icon={Cog} iconTone="purple" compact>
					<p>It finds the pattern that links the features to the answer, such as a line.</p>
				</GlassCard>
			</li>
			<li>
				<GlassCard title="3. Predict" icon={Sparkles} iconTone="green" compact>
					<p>For a new example, it uses the pattern to give an answer.</p>
				</GlassCard>
			</li>
		</ol>
	</Section>

	<Section id="regression" title="Regression">
		<p>
			<Term id="regression" text="Regression" /> predicts a number, such as the power a chip uses. With
			one feature we can draw it: the line is the model. Try to fit the line yourself, then let the model
			find the best line.
		</p>
		<FitTheLine />
		<p>
			Real models use all the features, not only activity. Other regression tasks in engineering:
			path delay, battery charge left and tomorrow's electricity demand. Outside engineering: house
			prices.
		</p>
		<h3>Measuring a regression model</h3>
		<p>
			Each prediction misses by some amount: actual minus predicted. The metrics sum up the misses
			over the test set. Here they are for four example houses, with prices in ₹ lakh.
		</p>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="table-wrap glass" role="region" aria-labelledby="houses-caption" tabindex="0">
			<table class="houses">
				<caption id="houses-caption">Four test houses (illustrative)</caption>
				<thead>
					<tr>
						<th scope="col">House</th>
						<th scope="col">Actual</th>
						<th scope="col">Predicted</th>
						<th scope="col">Miss</th>
					</tr>
				</thead>
				<tbody>
					{#each houses as h (h.house)}
						<tr>
							<th scope="row">{h.house}</th>
							<td>{h.actual}</td>
							<td>{h.predicted}</td>
							<td>{Math.abs(h.actual - h.predicted)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<dl class="metrics grid-auto">
			<div class="glass">
				<dt><Term id="mae" text="MAE" /> · mean absolute error</dt>
				<dd class="value">3.0</dd>
				<dd>(2 + 5 + 1 + 4) ÷ 4. The average miss, in ₹ lakh.</dd>
			</div>
			<div class="glass">
				<dt>MSE · mean squared error</dt>
				<dd class="value">11.5</dd>
				<dd>(4 + 25 + 1 + 16) ÷ 4. Squaring makes big misses count much more.</dd>
			</div>
			<div class="glass">
				<dt>RMSE · root mean squared error</dt>
				<dd class="value">3.4</dd>
				<dd>√11.5. Back in ₹ lakh, and still strict on big misses.</dd>
			</div>
			<div class="glass">
				<dt>R² · share explained</dt>
				<dd class="value">0.95</dd>
				<dd>1 is perfect; 0 is no better than always guessing the average (68.75).</dd>
			</div>
		</dl>
		<p>Lower is better for MAE, MSE and RMSE. Higher is better for R².</p>
	</Section>

	<Section id="classification" title="Classification">
		<p>
			<Term id="classification" text="Classification" /> predicts a category, such as pass or fail. The
			model below is a logistic regression. It learns a <Term id="decision-boundary" />: chips on
			one side are predicted to pass, on the other side to fail.
		</p>
		<ClassifyAChip />
		<h3>Why recall matters when a miss is costly</h3>
		<p>
			A <Term id="confusion-matrix" /> counts right and wrong answers. Here is an illustrative screening
			test for a disease: 100 patients, 20 of whom have it.
		</p>
		<div class="glass example">
			<ConfusionMatrix
				caption="Screening test, 100 patients (illustrative)"
				counts={{ tp: 15, fn: 5, fp: 8, tn: 72 }}
				positive="Disease"
				negative="Healthy"
			/>
		</div>
		<Callout kind="warning" title="Accuracy can hide misses">
			<p>
				Accuracy is 87 %, which sounds good, yet 5 of the 20 patients were missed. When a miss is
				costly, watch <Term id="recall" />. When false alarms are costly, watch
				<Term id="precision" />. For chip testing, a missed failure means a faulty chip ships to a
				customer, so recall matters most.
			</p>
		</Callout>
	</Section>

	<Section id="clustering" title="Clustering">
		<p>
			<Term id="clustering" text="Clustering" /> groups similar items when there are no labels. K-means
			is the most common method. Watch it group wireless sensor nodes step by step.
		</p>
		<KMeansStepper />
		<p>
			Nobody told the model which nodes are cameras. It found the groups itself; people then give
			them names.
		</p>
	</Section>

	<Section id="anomaly-detection" title="Anomaly detection">
		<p>
			<Term id="anomaly-detection" text="Anomaly detection" /> learns what normal looks like and flags
			readings that are not. The simplest rule flags readings far from the average. An Isolation Forest
			is a more advanced method.
		</p>
		<AnomalySlider />
		<p>
			Too sensitive, and normal readings raise false alarms. Not sensitive enough, and real faults
			slip through. It is the same trade-off as precision and recall.
		</p>
	</Section>

	<Section id="fitting" title="Underfitting and overfitting">
		<p>
			A model can learn too little or too much. <Term id="underfitting" text="Underfitting" /> means it
			is too simple to catch the pattern. <Term id="overfitting" text="Overfitting" /> means it learned
			the noise in its training data too.
		</p>
		<FitDegree />
		<Callout kind="tip" title="Think of students">
			<p>
				A student who memorises past papers word for word is overfitting. One who learned a single
				formula for everything is underfitting.
			</p>
		</Callout>
	</Section>

	<Section id="algorithms" title="Common algorithms">
		<p>The Python library scikit-learn provides all of these with almost the same code.</p>
		<ul class="algorithms">
			{#each algorithms as a (a.name)}
				<li class="glass">
					<div class="algo-head">
						<h3>{a.name}</h3>
						<Modal
							title="How {a.name.toLowerCase()} works"
							triggerClass="icon-button info"
							triggerLabel="How {a.name} works"
							triggerTip="Learn more"
						>
							{#snippet trigger()}<Info aria-hidden="true" size={18} />{/snippet}
							{#snippet media()}<AlgorithmIllustration id={a.id} label={a.picture} />{/snippet}
							<ol class="steps">
								{#each a.steps as step (step)}<li>{step}</li>{/each}
							</ol>
							<div class="example-box">
								<p class="example-label">
									<Lightbulb aria-hidden="true" size={18} /> Example
								</p>
								<p>{a.example}</p>
							</div>
						</Modal>
					</div>
					<p class="tags">
						{#each a.tasks as t (t)}<TaskTag type={t} />{/each}
					</p>
					<p>{a.what}</p>
					<p class="example"><strong>Example:</strong> {a.example}</p>
				</li>
			{/each}
		</ul>
	</Section>

	<Section id="key-points" title="Key points" icon={ListChecks}>
		<KeyPoints
			points={[
				'A model learns by making a guess, measuring the error and adjusting itself to reduce that error.',
				'Regression predicts a number; classification predicts a category.',
				'Clustering finds groups in data without labels; anomaly detection flags the readings that do not fit.',
				'An underfit model is too simple to see the pattern; an overfit model memorises the training data.',
				'Judge a model on test data it has never seen, not on its training data.',
				'Many algorithms exist, such as linear regression, decision trees and k-means; each fits a different kind of task.'
			]}
		/>
	</Section>

	<Section id="quiz" title="Quiz" icon={ClipboardCheck}>
		<p>Check what you've learned.</p>
		<QuizSet questions={modelsQuiz} {sectionTitles} />
	</Section>
</Page>

<style>
	.strip {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.strip > li {
		display: grid;
	}
	.table-wrap {
		overflow-x: auto;
		max-inline-size: 100%;
	}
	.houses {
		inline-size: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	.houses caption {
		padding: var(--space-3) var(--space-4);
		text-align: start;
		font-weight: 800;
		color: var(--ink-strong);
	}
	.houses th,
	.houses td {
		padding: var(--space-2) var(--space-4);
		border-block-start: 1px solid var(--line);
		text-align: end;
	}
	.houses th:first-child {
		text-align: start;
	}
	.houses thead th {
		background: var(--primary-soft);
		font-family: var(--font-heading);
		font-weight: 600;
	}
	.metrics {
		--grid-min: 12rem;
		margin: 0;
	}
	.metrics > div {
		display: grid;
		align-content: start;
		gap: var(--space-1);
		padding: var(--space-4);
	}
	.metrics dt {
		font-weight: 700;
		color: var(--ink-strong);
	}
	.metrics dd {
		margin: 0;
		font-size: var(--step--1);
	}
	.metrics .value {
		font-family: var(--font-heading);
		font-size: var(--step-2);
		font-weight: 700;
		color: var(--ink-strong);
	}
	/* Algorithm cards, three to a row on wide screens: name and info button, then the task tags. */
	.algorithms {
		display: grid;
		gap: var(--space-3);
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (width >= 60rem) {
		.algorithms {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.algorithms > li {
		display: grid;
		align-content: start;
		gap: var(--space-2);
		padding: var(--space-4);
		font-size: var(--step--1);
	}
	.algo-head {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--space-2);
	}
	.algo-head :global(.info) {
		flex: none;
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		margin: calc(-1 * var(--space-2));
	}
	/* The dialog sits inside the card, so reset the card's smaller text. */
	.algorithms :global(dialog) {
		font-size: var(--step-0);
	}
	.algorithms h3 {
		font-size: var(--step-0);
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}
	/* Steps numbered in coloured circles. */
	.steps {
		display: grid;
		gap: var(--space-3);
		margin-block: var(--space-2) var(--space-4);
		padding: 0;
		list-style: none;
		counter-reset: step;
	}
	.steps li {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr);
		align-items: start;
		gap: var(--space-3);
		margin: 0;
		counter-increment: step;
	}
	.steps li::before {
		content: counter(step) / '';
		display: grid;
		place-items: center;
		inline-size: 2rem;
		block-size: 2rem;
		border-radius: 50%;
		background: var(--primary);
		color: var(--on-primary);
		font-weight: 700;
		font-size: var(--step--1);
	}
	.example-box {
		display: grid;
		gap: var(--space-1);
		padding: var(--space-3) var(--space-4);
		border-inline-start: 4px solid var(--tone-orange);
		border-radius: var(--radius);
		background: var(--tone-orange-soft);
	}
	.example-box p {
		margin: 0;
	}
	.example-label {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--tone-orange);
		font-weight: 700;
		font-size: var(--step--1);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	@media (forced-colors: active) {
		.steps li::before {
			border: 1px solid CanvasText;
		}
	}
</style>
