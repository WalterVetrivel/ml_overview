<script lang="ts">
	import Brain from '@lucide/svelte/icons/brain';
	import Database from '@lucide/svelte/icons/database';
	import ChartSpline from '@lucide/svelte/icons/chart-spline';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import User from '@lucide/svelte/icons/user';
	import Clock from '@lucide/svelte/icons/clock';
	import Gauge from '@lucide/svelte/icons/gauge';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Page from '#lib/components/shell/Page.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import ChipIllustration from '#lib/components/illustrations/ChipIllustration.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { pageHref } from '#lib/paths.ts';

	const [home, whatIsMl, data, models, evaluate, playground, resources, about] = pages;

	const paths = [
		{
			link: whatIsMl,
			icon: Brain,
			tone: 'sky' as const,
			text: 'What machine learning is, how it differs from normal programming, and where it is used.'
		},
		{
			link: data,
			icon: Database,
			tone: 'green' as const,
			text: 'Why data matters, how to clean it, and how to split it for training and testing.'
		},
		{
			link: models,
			icon: ChartSpline,
			tone: 'orange' as const,
			text: 'How models learn to predict numbers and categories, find groups and spot faults.'
		},
		{
			link: evaluate,
			icon: Gauge,
			tone: 'purple' as const,
			text: 'How to tell if a model is good enough, how to make it better, and how to explain it.'
		}
	];

	// The first 30 rows of the simulated chip test log (data/chips.csv).
	const preview = [
		[55, 907.9],
		[35, 557.1],
		[60, 1105.8],
		[50, 483.7],
		[45, 523.4],
		[55, 1117.3],
		[35, 388.6],
		[45, 669.5],
		[25, 353.2],
		[60, 916.9],
		[40, 711.3],
		[50, 729.3],
		[55, 833.3],
		[10, 211.9],
		[15, 211.9],
		[35, 347.8],
		[50, 347.9],
		[50, 288.8],
		[30, 271.5],
		[45, 723.3],
		[40, 492.8],
		[60, 564.8],
		[45, 596.6],
		[60, 483.1],
		[15, 215.3],
		[60, 413.1],
		[15, 160.9],
		[25, 333.4],
		[55, 1069.4],
		[50, 677.2]
	].map(([x, y]) => ({ x, y }));
</script>

<Page link={home}>
	{#snippet header()}
		<div class="hero">
			<div class="hero-text">
				<h1 class="hero-title">
					An overview of <br /><span class="gradient">machine learning</span>
				</h1>
				<p class="hero-lead">
					Learn the basics of machine learning with short explanations, examples you can try, and
					data from electronics, embedded systems and chip design. You do not need to know how to
					code.
				</p>
				<div class="cluster">
					<LinkButton href={pageHref(whatIsMl.path)} icon={ArrowRight}>Start learning</LinkButton>
					<LinkButton href={pageHref(playground.path)} variant="secondary" icon={FlaskConical}>
						Go to the playground
					</LinkButton>
				</div>
			</div>
			<div class="hero-art">
				<ChipIllustration />
			</div>
		</div>
	{/snippet}

	<section class="home-section" aria-labelledby="paths-title">
		<h2 id="paths-title">Learn step by step</h2>
		<ol class="paths grid-auto">
			{#each paths as path, i (path.link.path)}
				<li>
					<GlassCard
						title="{i + 1}. {path.link.title}"
						href={pageHref(path.link.path)}
						icon={path.icon}
						iconTone={path.tone}
					>
						<p>{path.text}</p>
						{#snippet footer()}
							<p class="time"><Clock aria-hidden="true" size={16} /> About 10 minutes</p>
						{/snippet}
					</GlassCard>
				</li>
			{/each}
		</ol>
	</section>

	<section class="home-section" aria-labelledby="playground-title">
		<div class="playground glass">
			<div class="playground-text">
				<h2 id="playground-title">Try it in the playground</h2>
				<p>
					Train small models on simulated chip test data and sensor logs, right in your browser.
					Change the settings and see how the predictions change.
				</p>
				<div>
					<LinkButton href={pageHref(playground.path)} icon={FlaskConical}>
						Open the playground
					</LinkButton>
				</div>
			</div>
			<div class="playground-chart">
				<XYChart
					title="Switching activity and power in 30 test chips"
					summary="Chips that switch more use more power, but the points are spread out."
					xLabel="Switching activity (%)"
					yLabel="Power (mW)"
					series={[{ name: 'Test chips', points: preview }]}
					decimals={0}
				/>
			</div>
		</div>
	</section>

	<section class="home-section" aria-labelledby="more-title">
		<h2 id="more-title">More on this site</h2>
		<div class="grid-auto">
			<GlassCard
				title={resources.title}
				href={pageHref(resources.path)}
				icon={FolderOpen}
				iconTone="sky"
			>
				<p>The slides, the lab notebooks, a glossary and further reading.</p>
			</GlassCard>
			<GlassCard title={about.title} href={pageHref(about.path)} icon={User} iconTone="purple">
				<p>Who made this site, and how and why it was built.</p>
			</GlassCard>
		</div>
	</section>
</Page>

<style>
	/* Text on the left and the chip on the right, centred on each other. */
	.hero {
		display: grid;
		gap: var(--space-5) var(--space-7);
		align-items: center;
		padding-block: var(--space-3) var(--space-5);
	}
	@media (width >= 48rem) {
		.hero {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}
	}
	.hero-text {
		display: grid;
		gap: var(--space-4);
		align-content: center;
	}
	.hero-title {
		font-size: clamp(2.25rem, 1.5rem + 3vw, 3.75rem);
		font-weight: 800;
		line-height: 1.1;
		letter-spacing: -0.01em;
	}
	/* "machine learning" on its own line in a blue, magenta and orange gradient. */
	.gradient {
		display: inline-block;
		padding-block-end: 0.08em;
		color: light-dark(#1d4fd8, #7aa2ff);
		background: linear-gradient(
			90deg,
			light-dark(#1d4fd8, #7aa2ff),
			light-dark(#b0127a, #ff7ad1) 50%,
			light-dark(#c2410c, #ffab70)
		);
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}
	@media (forced-colors: active) {
		.gradient {
			background: none;
			-webkit-text-fill-color: currentColor;
		}
	}
	.hero-lead {
		max-inline-size: 38rem;
		font-size: var(--step-1);
		color: var(--ink);
	}
	.hero-art {
		inline-size: 100%;
		max-inline-size: min(24rem, 70%);
		justify-self: center;
		align-self: center;
	}
	.home-section {
		display: grid;
		gap: var(--space-4);
	}
	.paths {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.paths > li {
		display: grid;
	}
	.time {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--muted);
		font-size: var(--step--1);
	}
	.playground {
		display: grid;
		gap: var(--space-5);
		align-items: center;
		padding: var(--space-5);
	}
	@media (width >= 60rem) {
		.playground {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
	}
	.playground-text {
		display: grid;
		gap: var(--space-3);
	}
</style>
