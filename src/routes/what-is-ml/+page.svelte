<script lang="ts">
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import ClipboardCheck from '@lucide/svelte/icons/clipboard-check';
	import Tags from '@lucide/svelte/icons/tags';
	import Shapes from '@lucide/svelte/icons/shapes';
	import Gamepad from '@lucide/svelte/icons/gamepad-2';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import Callout from '#lib/components/ui/Callout.svelte';
	import Term from '#lib/components/ui/Term.svelte';
	import QuizSet from '#lib/components/ui/QuizSet.svelte';
	import KeyPoints from '#lib/components/ui/KeyPoints.svelte';
	import AiRings from '#lib/interactives/AiRings.svelte';
	import ChildLearningIllustration from '#lib/components/illustrations/ChildLearningIllustration.svelte';
	import ProgramVsMl from '#lib/interactives/ProgramVsMl.svelte';
	import WorkflowLoop from '#lib/interactives/WorkflowLoop.svelte';
	import ApplicationFilter from '#lib/interactives/ApplicationFilter.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { whatIsMlQuiz } from '#lib/content/quizzes.ts';

	const link = pages[1];
	const sections = [
		{ id: 'what-is-ml', title: 'What machine learning is' },
		{ id: 'ml-vs-programming', title: 'ML and normal programming' },
		{ id: 'types', title: 'Three types of ML' },
		{ id: 'workflow', title: 'The steps of an ML project' },
		{ id: 'applications', title: 'Where ML is used' },
		{ id: 'key-points', title: 'Key points', revise: true, icon: ListChecks },
		{ id: 'quiz', title: 'Quiz', revise: true, icon: ClipboardCheck }
	];
	const sectionTitles = Object.fromEntries(sections.map((s) => [s.id, s.title]));
</script>

<Page {link} {sections}>
	<Section id="what-is-ml" title="What machine learning is">
		<blockquote class="quote">
			<p>
				“The field of study that gives computers the ability to learn without being explicitly
				programmed.”
			</p>
			<footer>Arthur Samuel, 1959</footer>
		</blockquote>
		<p>
			In simple words: instead of writing every rule yourself, you show the computer many examples
			and it finds the rules. <Term id="machine-learning" text="Machine learning" /> is one part of
			<Term id="artificial-intelligence" />, and <Term id="deep-learning" /> is one part of machine learning.
		</p>
		<p>Click a ring to see what it means.</p>
		<AiRings />
		<Callout kind="note" title="Where do Gen AI, LLMs and agentic AI fit?">
			<p>All three sit inside the deep learning ring.</p>
			<ul class="list">
				<li>
					<strong>Generative AI (Gen AI)</strong> creates new content, such as text, images or code, instead
					of only sorting or predicting.
				</li>
				<li>
					<strong>Large language models (LLMs)</strong>, such as ChatGPT, Gemini and Claude, are
					generative models trained on huge amounts of text to predict the next word.
				</li>
				<li>
					<strong>Agentic AI</strong> uses an LLM to plan steps and use tools, such as search or a calculator,
					to finish a task with less help from a person.
				</li>
			</ul>
		</Callout>
	</Section>

	<Section id="ml-vs-programming" title="ML and normal programming">
		<p>
			In normal programming, a person writes the rules. In machine learning, the computer works out
			the rules from data and the right answers. The result of learning is a
			<Term id="model" />.
		</p>
		<ProgramVsMl />
		<div class="child glass">
			<ChildLearningIllustration />
			<div class="child-text">
				<h3>A child learns from examples</h3>
				<p>
					Nobody gives a child a rule book for colours and shapes. They see many things and notice
					what they share. Machine learning works the same way.
				</p>
				<dl class="child-map">
					<div>
						<dt>Objects seen</dt>
						<dd>data (examples)</dd>
					</div>
					<div>
						<dt>Colour, shape</dt>
						<dd>features</dd>
					</div>
					<div>
						<dt>“Red”, “circle”</dt>
						<dd>patterns learned</dd>
					</div>
				</dl>
			</div>
		</div>
	</Section>

	<Section id="types" title="Three types of ML">
		<p>
			Machine learning methods are grouped by the kind of data they learn from: whether each example
			comes with the right answer, or whether the computer learns by trying things.
		</p>
		<div class="grid-auto types">
			<GlassCard title="Supervised learning" icon={Tags} iconTone="sky">
				<p>
					<Term id="supervised-learning" text="Learns from examples" /> that come with the right answer,
					called a <Term id="label" />.
				</p>
				<ul>
					<li><strong>Everyday:</strong> marking emails as spam, predicting house prices.</li>
					<li>
						<strong>Engineering:</strong> predicting the power a chip uses from its voltage and clock.
					</li>
				</ul>
				<p>
					It has two kinds of task: <Term id="regression" /> predicts a number and
					<Term id="classification" /> predicts a category.
				</p>
			</GlassCard>
			<GlassCard title="Unsupervised learning" icon={Shapes} iconTone="purple">
				<p>
					<Term id="unsupervised-learning" text="Finds patterns in data" /> that has no answers.
				</p>
				<ul>
					<li><strong>Everyday:</strong> grouping shoppers who buy similar things.</li>
					<li>
						<strong>Engineering:</strong> grouping IoT devices, or spotting unusual sensor readings.
					</li>
				</ul>
				<p>
					Common tasks are <Term id="clustering" /> and <Term id="anomaly-detection" />.
				</p>
			</GlassCard>
			<GlassCard title="Reinforcement learning" icon={Gamepad} iconTone="orange">
				<p>
					<Term id="reinforcement-learning" text="Learns by trial and error" />. It gets a reward
					for good actions and a penalty for bad ones.
				</p>
				<ul>
					<li><strong>Everyday:</strong> game-playing programs, robots learning to walk.</li>
					<li><strong>Engineering:</strong> placing blocks on a chip floorplan, in research.</li>
				</ul>
			</GlassCard>
		</div>
		<p>
			Some projects mix the first two. <strong>Semi-supervised learning</strong> uses a few labelled examples
			and many unlabelled ones, which helps when labels are slow or costly to get, such as testing every
			chip in the lab.
		</p>
	</Section>

	<Section id="workflow" title="The steps of an ML project">
		<p>
			Most ML projects follow the same eight steps. The examples follow two projects: predicting
			house prices, and predicting the power a chip uses. You first
			<Term id="training" text="train" /> a model, then use it to make a
			<Term id="prediction" />.
		</p>
		<WorkflowLoop />
		<Callout kind="note" title="Expect to go back">
			<p>
				After you check the results, you often go back to an earlier step. Real projects go round
				the loop several times.
			</p>
		</Callout>
	</Section>

	<Section id="applications" title="Where ML is used">
		<p>
			Each card shows one use of ML and the type of task it is. Use the buttons to show one type.
		</p>
		<ApplicationFilter />
	</Section>

	<Section id="key-points" title="Key points" icon={ListChecks}>
		<KeyPoints
			points={[
				'Machine learning lets a computer learn patterns from examples instead of following rules written by a person.',
				'In normal programming you give rules and data to get answers. In ML you give data and answers, and the computer finds the rules.',
				'Deep learning is a part of machine learning, and machine learning is a part of AI.',
				'The three types of ML are supervised (with labels), unsupervised (without labels) and reinforcement learning (with rewards).',
				'An ML project goes from a question, to data, to a trained model, to testing, and then to use.',
				'ML tasks include classification (a category), regression (a number) and clustering (groups).'
			]}
		/>
	</Section>

	<Section id="quiz" title="Quiz" icon={ClipboardCheck}>
		<p>Check what you've learned.</p>
		<QuizSet questions={whatIsMlQuiz} {sectionTitles} />
	</Section>
</Page>

<style>
	.list {
		display: grid;
		gap: var(--space-1);
		padding-inline-start: 1.25rem;
	}
	.child {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		align-items: center;
		gap: var(--space-5);
		padding: var(--space-5);
	}
	.child-text {
		display: grid;
		gap: var(--space-3);
	}
	.child-map {
		display: grid;
		gap: var(--space-1);
		margin: 0;
	}
	.child-map div {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.child-map dt {
		font-weight: 700;
		color: var(--ink-strong);
	}
	.child-map dt::after {
		content: ' →' / '';
		color: var(--muted);
	}
	.child-map dd {
		margin: 0;
	}
	.quote {
		margin: 0;
		padding: var(--space-4) var(--space-5);
		border-radius: var(--radius);
		background: var(--primary-soft);
	}
	.quote p {
		font-family: var(--font-heading);
		font-size: var(--step-1);
		color: var(--ink-strong);
	}
	.quote footer {
		margin-block-start: var(--space-2);
		color: var(--ink);
		font-size: var(--step--1);
	}
	.types :global(ul) {
		display: grid;
		gap: var(--space-1);
		padding-inline-start: 1.25rem;
	}
</style>
