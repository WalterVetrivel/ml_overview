<script lang="ts">
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import ClipboardCheck from '@lucide/svelte/icons/clipboard-check';
	import Database from '@lucide/svelte/icons/database';
	import Eraser from '@lucide/svelte/icons/eraser';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';
	import Target from '@lucide/svelte/icons/target';
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import Copy from '@lucide/svelte/icons/copy';
	import Users from '@lucide/svelte/icons/users';
	import TriangleAlert from '@lucide/svelte/icons/triangle-exclamation-point';
	import History from '@lucide/svelte/icons/clock-arrow-left';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import Callout from '#lib/components/ui/Callout.svelte';
	import Term from '#lib/components/ui/Term.svelte';
	import QuizSet from '#lib/components/ui/QuizSet.svelte';
	import KeyPoints from '#lib/components/ui/KeyPoints.svelte';
	import CleanTheLog from '#lib/interactives/CleanTheLog.svelte';
	import FeatureLabelPicker from '#lib/interactives/FeatureLabelPicker.svelte';
	import SurvivorPlane from '#lib/interactives/SurvivorPlane.svelte';
	import SplitGrid from '#lib/interactives/SplitGrid.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { dataQuiz } from '#lib/content/quizzes.ts';

	const link = pages[2];
	const sections = [
		{ id: 'why-data', title: 'Why data matters' },
		{ id: 'cleaning', title: 'Cleaning data' },
		{ id: 'features-labels', title: 'Features and labels' },
		{ id: 'bias', title: 'Bias in data' },
		{ id: 'splitting', title: 'Splitting data' },
		{ id: 'key-points', title: 'Key points', revise: true, icon: ListChecks },
		{ id: 'quiz', title: 'Quiz', revise: true, icon: ClipboardCheck }
	];
	const tones = ['sky', 'green', 'orange', 'purple'] as const;
	const sectionTitles = Object.fromEntries(sections.map((s) => [s.id, s.title]));

	const goodFeatures = [
		{
			title: 'Relevant',
			icon: Target,
			text: 'It plausibly affects the label.',
			house: 'Area affects price.',
			engineering: 'Clock frequency affects power.'
		},
		{
			title: 'Known in advance',
			icon: CalendarClock,
			text: 'You have it when you predict, not afterwards.',
			house: 'The number of bedrooms is known before the sale.',
			engineering: 'The operating settings are known before the chip is tested.'
		},
		{
			title: 'No leaks',
			icon: KeyRound,
			text: 'It does not give away the answer.',
			house: '"Stamp duty paid" is worked out from the price.',
			engineering: '"Supply current" is measured in the same test as power.'
		},
		{
			title: 'Not repeated',
			icon: Copy,
			text: 'It adds something the other features do not.',
			house: 'Area in sq ft and in m² say the same thing.',
			engineering: 'Clock in MHz and clock period in ns say the same thing.'
		}
	];

	const biasTypes = [
		{
			title: 'Unrepresentative sample',
			icon: Users,
			text: 'A face-recognition model trained mostly on one group of people works worse for others.',
			engineering: 'Data from one chip design and one process may not hold for another.'
		},
		{
			title: 'Missing cases',
			icon: TriangleAlert,
			text: 'A machine-health model trained only on healthy machines never learns what failure looks like.',
			engineering: 'Boards that failed in the field are returned but never logged.'
		},
		{
			title: 'Historical bias',
			icon: History,
			text: 'A loan model trained on past decisions repeats any unfairness in those decisions.',
			engineering: 'Operating points chosen by habit, so other settings are never tested.'
		}
	];
</script>

<Page {link} {sections}>
	<Section id="why-data" title="Why data matters">
		<p>
			Data is what a model learns from. How much data you have, and how good it is, set a limit on
			how good any model can be. Most of the work in an ML project goes into the data.
		</p>
		<h3>Three jobs before training</h3>
		<ol class="strip grid-3">
			<li>
				<GlassCard title="1. Collect" icon={Database} iconTone="sky" level={4} compact>
					<p>Gather relevant examples that look like real use: sensors, logs and records.</p>
				</GlassCard>
			</li>
			<li>
				<GlassCard title="2. Clean" icon={Eraser} iconTone="green" level={4} compact>
					<p>Fix errors and gaps before training, not after.</p>
				</GlassCard>
			</li>
			<li>
				<GlassCard title="3. Validate" icon={ShieldCheck} iconTone="orange" level={4} compact>
					<p>Check quality and labels, so the data matches the real task.</p>
				</GlassCard>
			</li>
		</ol>
		<Callout kind="note" title="Garbage in, garbage out">
			<p>A model is only as good as its data. A clever algorithm cannot fix wrong data.</p>
		</Callout>
	</Section>

	<Section id="cleaning" title="Cleaning data">
		<p>Common cleaning steps are:</p>
		<ul class="list">
			<li>Deal with missing values, by filling them in or removing the row.</li>
			<li>Remove repeated rows, which make some examples count twice.</li>
			<li>Use the same units and formats everywhere.</li>
			<li>
				Look for <Term id="outlier" text="outliers" /> and values that cannot be true, such as a switching
				activity of 150 %.
			</li>
		</ul>
		<p>Try it on a small chip test log. Each button fixes one kind of problem.</p>
		<CleanTheLog />
	</Section>

	<Section id="features-labels" title="Features and labels">
		<p>
			A <Term id="feature" /> is an input the model uses, such as the area of a house or the clock frequency
			of a chip. The <Term id="label" /> is the answer we want the model to predict, such as the price
			or the power. Each row is one example.
		</p>
		<p>
			The same table can support different tasks, depending on which column is the label. Try it
			below.
		</p>
		<FeatureLabelPicker />
		<h3>Choosing good features</h3>
		<p>
			Choosing features is where your own knowledge of the subject matters most. A good feature is:
		</p>
		<div class="grid-auto two-up">
			{#each goodFeatures as f, i (f.title)}
				<GlassCard title={f.title} icon={f.icon} iconTone={tones[i % tones.length]} level={4}>
					<p>{f.text}</p>
					<dl class="examples">
						<dt>Example: house prices</dt>
						<dd>{f.house}</dd>
						<dt>Example: engineering</dt>
						<dd>{f.engineering}</dd>
					</dl>
				</GlassCard>
			{/each}
		</div>
		<Callout kind="warning" title="Watch for leaks">
			<p>
				<Term id="data-leakage" text="A leak" /> is a feature you only know after the outcome. It makes
				a model look excellent in testing and useless in practice.
			</p>
		</Callout>
	</Section>

	<Section id="bias" title="Bias in data">
		<p>
			<Term id="bias" text="Bias in data" /> means the data does not fairly represent the real world.
			The model then learns a skewed picture and makes unfair or wrong predictions. A well-known story
			from the Second World War, usually told about the statistician Abraham Wald, shows how easy it is
			to miss.
		</p>
		<SurvivorPlane />
		<Callout kind="engineering">
			<p>
				The same thing happens when only chips that pass are kept in the test log, or when boards
				that failed in the field are never logged. A model trained only on the survivors cannot
				learn what causes failure. Before you clean a log, ask what it does not record.
			</p>
		</Callout>
		<h3>Three common kinds of bias</h3>
		<div class="grid-3">
			{#each biasTypes as b, i (b.title)}
				<GlassCard
					title={b.title}
					icon={b.icon}
					iconTone={tones[i % tones.length]}
					level={4}
					compact
				>
					<p>{b.text}</p>
					<p><strong>In engineering:</strong> {b.engineering}</p>
				</GlassCard>
			{/each}
		</div>
		<h3>How to reduce bias</h3>
		<ul class="list">
			<li>Collect data from different sources, machines and conditions.</li>
			<li>Log failures and rare cases, not only successes.</li>
			<li>Check how well the model works for each group separately.</li>
			<li>Test on real, recent data before you use the model.</li>
		</ul>
		<p>
			A model learns its data, not the truth. Ask who collected the data, how, and what is missing.
		</p>
	</Section>

	<Section id="splitting" title="Splitting data">
		<p>
			Before training, split the data into two sets. The <Term id="training-set" /> is what the model
			learns from. The <Term id="test-set" /> is kept aside and used only at the end, to give an honest
			score on examples the model has not seen.
		</p>
		<p>
			Each square below is one chip. Use the slider under the squares to change the test share, and
			press Shuffle to split again at random.
		</p>
		<SplitGrid />
		<div class="grid-3">
			<GlassCard title="Shuffle first" level={3} compact>
				<p>Split at random, so both sets hold a similar mix of chips.</p>
			</GlassCard>
			<GlassCard title="Why 80 and 20?" level={3} compact>
				<p>It is a common default. With a very large dataset, a smaller test share is enough.</p>
			</GlassCard>
			<GlassCard title="Like an exam" level={3} compact>
				<p>Questions that students have already seen tell you little about what they understand.</p>
			</GlassCard>
		</div>
		<p>
			To compare model settings, such as how deep a decision tree can grow, keep a third
			<Term id="validation-set" />, or use <Term id="cross-validation" />. Cross-validation splits
			the training data into, say, 5 parts, trains 5 times with a different part held back each
			time, and averages the scores. Either way, the test set stays unseen until the end.
		</p>
	</Section>

	<Section id="key-points" title="Key points" icon={ListChecks}>
		<KeyPoints
			points={[
				'A model can only be as good as the data it learns from.',
				'Clean data before training: fix missing values, duplicates, wrong units and impossible readings.',
				'Features are the inputs a model uses; the label is the answer it learns to predict.',
				'Good features are relevant, known before the prediction, free of leaks and not repeats of each other.',
				'Biased data gives biased models, so check which cases are missing from your data.',
				'Shuffle, then split the data into a training set and a test set, and keep the test set unseen until the end.'
			]}
		/>
	</Section>

	<Section id="quiz" title="Quiz" icon={ClipboardCheck}>
		<p>Check what you've learned.</p>
		<QuizSet questions={dataQuiz} {sectionTitles} />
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
	.two-up {
		--grid-min: 20rem;
	}
	.list {
		display: grid;
		gap: var(--space-1);
		padding-inline-start: 1.25rem;
	}
	.examples {
		display: grid;
		gap: var(--space-1);
		margin: 0;
		font-size: var(--step--1);
	}
	.examples dt {
		font-weight: 700;
		color: var(--tone-sky);
	}
	.examples dd {
		margin: 0 0 var(--space-2);
	}
</style>
