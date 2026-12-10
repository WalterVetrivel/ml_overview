<script lang="ts">
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import ClipboardCheck from '@lucide/svelte/icons/clipboard-check';
	import Dumbbell from '@lucide/svelte/icons/dumbbell';
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import Lock from '@lucide/svelte/icons/lock';
	import Grid3x3 from '@lucide/svelte/icons/grid-3x3';
	import Shuffle from '@lucide/svelte/icons/shuffle';
	import Scale from '@lucide/svelte/icons/scale';
	import Scissors from '@lucide/svelte/icons/scissors';
	import Dog from '@lucide/svelte/icons/dog';
	import FileUser from '@lucide/svelte/icons/file-user';
	import House from '@lucide/svelte/icons/house';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import Callout from '#lib/components/ui/Callout.svelte';
	import Term from '#lib/components/ui/Term.svelte';
	import KeyPoints from '#lib/components/ui/KeyPoints.svelte';
	import QuizSet from '#lib/components/ui/QuizSet.svelte';
	import ReadMore from '#lib/components/ui/ReadMore.svelte';
	import ConfusionMatrix from '#lib/components/charts/ConfusionMatrix.svelte';
	import ThresholdCost from '#lib/interactives/ThresholdCost.svelte';
	import FeatureImportance from '#lib/interactives/FeatureImportance.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { evaluateQuiz } from '#lib/content/quizzes.ts';

	const link = pages[4];
	const sections = [
		{ id: 'accuracy-trap', title: 'The accuracy trap' },
		{ id: 'validation', title: 'Validation and test sets' },
		{ id: 'thresholds', title: 'Choosing a threshold' },
		{ id: 'tuning', title: 'Making a model better' },
		{ id: 'explain', title: 'Explaining a model' },
		{ id: 'pitfalls', title: 'When explanations mislead' },
		{ id: 'key-points', title: 'Key points', revise: true, icon: ListChecks },
		{ id: 'quiz', title: 'Quiz', revise: true, icon: ClipboardCheck }
	];
	const sectionTitles = Object.fromEntries(sections.map((s) => [s.id, s.title]));

	const sets = [
		{
			title: 'Training set (60 %)',
			icon: Dumbbell,
			tone: 'sky' as const,
			text: 'The model learns from these rows.'
		},
		{
			title: 'Validation set (20 %)',
			icon: SlidersHorizontal,
			tone: 'orange' as const,
			text: 'You use these rows many times, to compare models and settings.'
		},
		{
			title: 'Test set (20 %)',
			icon: Lock,
			tone: 'green' as const,
			text: 'Kept locked away and used once at the end, for an honest final score.'
		}
	];

	const levers = [
		{
			title: 'Better data',
			text: 'Fix errors, add the rare cases, and log failures as well as successes.'
		},
		{
			title: 'Better features',
			text: 'Add inputs that carry the signal. For power, the product of voltage squared and clock helps a linear model.'
		},
		{
			title: 'The right metric and threshold',
			text: 'Measure what the mistakes cost, then set the threshold to match.'
		},
		{
			title: 'A better algorithm',
			text: 'Try a tree or a random forest when a straight line cannot follow the pattern.'
		},
		{
			title: 'Hyperparameter tuning',
			text: 'Small gains at the end, once the steps above are done.'
		}
	];

	const cases = [
		{
			title: 'Husky or wolf',
			icon: Dog,
			tone: 'sky' as const,
			text: 'An image classifier told huskies from wolves well. An explanation showed it was looking at snow in the background, not at the animal.',
			lesson: 'High scores can hide the wrong reasons.'
		},
		{
			title: 'A hiring model',
			icon: FileUser,
			tone: 'orange' as const,
			text: 'A company trained a CV-screening model on ten years of past hiring, mostly of men. It learned to mark down CVs that mentioned women, and was dropped.',
			lesson: 'Check what the model relies on before you use it.'
		},
		{
			title: 'House price forecasts',
			icon: House,
			tone: 'purple' as const,
			text: 'A company used a price model to buy homes. Prices changed faster than the model expected, and it lost hundreds of millions of dollars.',
			lesson: 'Test on recent data and keep watching the model.'
		}
	];
</script>

<Page {link} {sections}>
	<Section id="accuracy-trap" title="The accuracy trap">
		<p>
			A model can score well and still be useless. This happens most with
			<Term id="imbalanced-data" />, where one class is rare.
		</p>
		<p>
			Suppose only 3 in every 100 chips fail the final test. A "model" that always says pass is
			right 97 times out of 100. Its accuracy is 97 %, yet it never catches a single faulty chip.
		</p>
		<div class="glass example">
			<ConfusionMatrix
				caption="A model that always says pass, on 100 chips (illustrative)"
				counts={{ tp: 0, fn: 3, fp: 0, tn: 97 }}
				positive="Fail"
				negative="Pass"
			/>
		</div>
		<div class="grid-auto two-up">
			<GlassCard title="Example: everyday" level={3} compact>
				<p>
					An airport bag scanner that always says "safe" is right almost every time, and misses
					every dangerous bag.
				</p>
			</GlassCard>
			<GlassCard title="Example: engineering" level={3} compact>
				<p>
					A fault detector on a motor that always says "healthy" looks accurate for months, then
					misses the one bearing that fails.
				</p>
			</GlassCard>
		</div>
		<Callout kind="tip" title="What to report instead">
			<p>
				Report <Term id="recall" /> and <Term id="precision" /> next to accuracy, and say how many real
				cases of the rare class there were. Agree on the metric before you train.
			</p>
		</Callout>
	</Section>

	<Section id="validation" title="Validation and test sets">
		<p>
			While you build a model, you compare many versions. If you pick the winner on the test set,
			the test set stops being unseen, and its score becomes too hopeful. So split the data three
			ways.
		</p>
		<div class="grid-3">
			{#each sets as s (s.title)}
				<GlassCard title={s.title} icon={s.icon} iconTone={s.tone} level={3} compact>
					<p>{s.text}</p>
				</GlassCard>
			{/each}
		</div>
		<p>
			When failures are rare, split so that each set gets its fair share of them. This is called a
			stratified split.
		</p>
		<h3>Cross-validation</h3>
		<p>
			With a small dataset, one validation set may be lucky or unlucky.
			<Term id="cross-validation" text="Cross-validation" /> splits the training rows into, say, 5 parts
			(folds). It trains 5 times, each time holding back a different fold to check on, and averages the
			5 scores. A result such as "0.84 ± 0.02" tells you both the score and how much it moves.
		</p>
		<Callout kind="warning" title="Data leakage">
			<p>
				<Term id="data-leakage" text="Leakage" /> is when training data holds information you would not
				have at prediction time. Three checks help: ask when each column is recorded, fit scaling and
				cleaning on the training rows only, and be suspicious of a score that looks too good.
			</p>
			<p>
				Example: a "returned by customer" flag predicts faulty chips perfectly, because it is only
				recorded after the chip has already failed.
			</p>
		</Callout>
	</Section>

	<Section id="thresholds" title="Choosing a threshold">
		<p>
			A classifier gives a chance, such as "62 % likely to fail". The
			<Term id="threshold" /> turns that chance into a yes or no. 50 % is only a habit. The right threshold
			depends on what each kind of mistake costs.
		</p>
		<p>
			Below, a logistic regression predicts which chips will fail their timing test. A missed
			failure means a faulty chip reaches a customer. A false alarm means a good chip goes for a
			slower second test. Change the costs and find the cheapest threshold.
		</p>
		<ThresholdCost />
		<p>
			A lower threshold catches more failures (higher recall) but raises more false alarms (lower
			precision). When a miss costs much more than a false alarm, the cheapest threshold is well
			below 50 %. Choose it on the validation set, never on the test set.
		</p>
		<Callout kind="note" title="ROC curves and AUC">
			<p>
				An ROC curve draws recall against the false alarm rate at every threshold. The area under it
				(AUC) sums up how well the model ranks failures above passes, whatever the threshold: 1 is
				perfect and 0.5 is a coin toss.
			</p>
		</Callout>
	</Section>

	<Section id="tuning" title="Making a model better">
		<p>
			A model has <strong>parameters</strong>, which it learns from data, such as the slope of a
			line. It also has <Term id="hyperparameter" text="hyperparameters" />, which you set before
			training, such as how deep a tree may grow.
		</p>
		<div class="grid-auto two-up">
			<GlassCard title="Example: everyday" level={3} compact>
				<p>
					Baking a cake: the oven temperature and time are hyperparameters you choose. How the cake
					rises is what the "model" does with them.
				</p>
			</GlassCard>
			<GlassCard title="Example: engineering" level={3} compact>
				<p>
					A PID controller: you tune the three gains. Tuning a model's hyperparameters is the same
					search for settings that work well.
				</p>
			</GlassCard>
		</div>
		<h3>Two ways to search</h3>
		<div class="grid-auto two-up">
			<GlassCard title="Grid search" icon={Grid3x3} iconTone="sky" level={4} compact>
				<p>
					Try every combination from a short list, such as depths 3, 5, 8 with 50, 100, 200 trees: 9
					models.
				</p>
			</GlassCard>
			<GlassCard title="Random search" icon={Shuffle} iconTone="purple" level={4} compact>
				<p>
					Try a fixed number of random combinations. With many hyperparameters, it usually finds
					good settings faster than a grid.
				</p>
			</GlassCard>
		</div>
		<p>
			Score each combination with cross-validation, then check the winner once on the test set.
			Watch the gap between training and validation scores: a big gap means
			<ReadMore path="models/" section="fitting" text="overfitting" />.
		</p>
		<h3>Regularisation</h3>
		<p>
			<Term id="regularisation" text="Regularisation" /> adds a penalty for complexity to the error the
			model tries to reduce. The model then prefers simpler patterns, which usually work better on new
			data.
		</p>
		<div class="grid-3">
			<GlassCard title="L2 (ridge)" icon={Scale} iconTone="sky" level={4} compact>
				<p>Shrinks every weight a little. Good when many features each add a small signal.</p>
			</GlassCard>
			<GlassCard title="L1 (lasso)" icon={Scissors} iconTone="orange" level={4} compact>
				<p>Pushes weak weights to exactly zero, so it also drops features that do not help.</p>
			</GlassCard>
			<GlassCard title="For trees" icon={SlidersHorizontal} iconTone="green" level={4} compact>
				<p>Limit the depth, ask for a minimum number of rows in each leaf, or stop early.</p>
			</GlassCard>
		</div>
		<h3>Rare classes</h3>
		<p>
			When failures are rare, the model can learn to ignore them. Fixes: lower the threshold, give
			the rare class more weight during training, or collect more examples of it. Never add or
			remove rows in the test set: it must look like real life.
		</p>
		<h3>Where real improvements come from</h3>
		<p>In most projects, the biggest gains come first in this list:</p>
		<ol class="levers">
			{#each levers as l (l.title)}
				<li><strong>{l.title}.</strong> {l.text}</li>
			{/each}
		</ol>
	</Section>

	<Section id="explain" title="Explaining a model">
		<p>
			<Term id="explainable-ai" text="Explainable AI" /> shows which inputs a model relied on, in terms
			people can check. It builds trust, helps find bugs such as leaks, and lets you check for unfair
			decisions. Start with a simple model you can read, such as a line or a small tree. Use a complex
			one only if it is clearly better, and explain it.
		</p>
		<h3>Global: what matters overall</h3>
		<p>
			<Term id="permutation-importance" text="Permutation importance" /> shuffles one feature in the test
			set and measures how much worse the model gets. If the model relies on that feature, the shuffle
			hurts. Try it with two models trained on the same chips.
		</p>
		<FeatureImportance />
		<p>
			A partial dependence plot goes one step further. It shows how the prediction changes as one
			feature moves while the others stay as they are, for example power rising with the clock.
		</p>
		<h3>Local: why this one prediction</h3>
		<p>
			SHAP values split one prediction into a push from each feature, starting from the average. For
			example, for a chip predicted to fail: low voltage pushes the risk up by 30 points, a high
			clock by 20, a cool room pulls it down by 5.
		</p>
		<p>
			A counterfactual asks what small change would flip the answer: "this chip would pass at 0.95 V
			instead of 0.85 V". It turns an explanation into an action.
		</p>
	</Section>

	<Section id="pitfalls" title="When explanations mislead">
		<p>
			An explanation describes the model, not the world. It shows what the model learned from the
			data, which may be a shortcut.
		</p>
		<Callout kind="warning" title="Correlation is not cause">
			<p>
				In a server room log, fan speed rises with chip temperature, so a model may use fan speed to
				predict heat. Turning the fans down will not cool the chips. The fans react to the heat;
				they do not cause it.
			</p>
		</Callout>
		<h3>Three real cases</h3>
		<div class="grid-3">
			{#each cases as c (c.title)}
				<GlassCard title={c.title} icon={c.icon} iconTone={c.tone} level={4}>
					<p>{c.text}</p>
					<p><strong>Lesson:</strong> {c.lesson}</p>
				</GlassCard>
			{/each}
		</div>
	</Section>

	<Section id="key-points" title="Key points" icon={ListChecks}>
		<KeyPoints
			points={[
				'Accuracy alone can hide a useless model when one class is rare; report recall and precision too.',
				'Use the validation set or cross-validation to compare models; use the test set once, at the end.',
				'Choose the threshold from what each kind of mistake costs, not from habit.',
				'Better data and features usually help more than tuning hyperparameters.',
				'Permutation importance shows what a model relies on overall; SHAP and counterfactuals explain one prediction.',
				'Explanations show what the model learned, not cause and effect. Check them with your own knowledge.'
			]}
		/>
	</Section>

	<Section id="quiz" title="Quiz" icon={ClipboardCheck}>
		<p>Check what you've learned.</p>
		<QuizSet questions={evaluateQuiz} {sectionTitles} />
	</Section>
</Page>

<style>
	.example {
		padding: var(--space-4) var(--space-5);
		max-inline-size: 32rem;
	}
	.two-up {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
	}
	.levers {
		display: grid;
		gap: var(--space-2);
		padding-inline-start: var(--space-5);
	}
</style>
