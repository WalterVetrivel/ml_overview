<script lang="ts">
	import type { Component } from 'svelte';
	import House from '@lucide/svelte/icons/house';
	import Brain from '@lucide/svelte/icons/brain';
	import Database from '@lucide/svelte/icons/database';
	import ChartScatter from '@lucide/svelte/icons/chart-scatter';
	import Gauge from '@lucide/svelte/icons/gauge';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import UserRound from '@lucide/svelte/icons/user-round';
	import { page } from '$app/state';
	import { pageHref } from '#lib/paths.ts';
	import { pages } from '#lib/content/pages.ts';

	let { label = 'Pages' }: { label?: string } = $props();

	const tones: Record<string, string> = {
		'': 'navy',
		'what-is-ml/': 'sky',
		'data/': 'green',
		'models/': 'orange',
		'evaluate/': 'navy',
		'playground/': 'purple',
		'resources/': 'sky',
		'about/': 'navy'
	};
	const icons: Record<string, Component> = {
		'': House,
		'what-is-ml/': Brain,
		'data/': Database,
		'models/': ChartScatter,
		'evaluate/': Gauge,
		'playground/': FlaskConical,
		'resources/': BookOpen,
		'about/': UserRound
	};
</script>

<nav class="page-menu" aria-label={label}>
	<ul>
		{#each pages as link (link.path)}
			{@const Icon = icons[link.path] ?? House}
			{@const href = pageHref(link.path)}
			<li>
				<!-- eslint-disable svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
				<a
					{href}
					class="tone-{tones[link.path] ?? 'navy'}"
					title={link.title}
					aria-current={page.url.pathname === href ? 'page' : undefined}
				>
					<span class="icon"><Icon aria-hidden="true" size={18} /></span>
					<span class="label">{link.title}</span>
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</li>
		{/each}
	</ul>
</nav>

<style>
	ul {
		display: grid;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-block-size: 2.75rem;
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius);
		color: var(--ink);
		font-weight: 600;
		text-decoration: none;
		transition:
			background-color var(--dur-fast) var(--ease),
			color var(--dur-fast) var(--ease);
	}
	/* Each page has its own colour, taken from the KIOT logo. */
	.icon {
		display: inline-grid;
		flex: none;
		place-items: center;
		inline-size: 2rem;
		block-size: 2rem;
		border-radius: var(--radius);
		background: var(--soft);
		color: var(--tone);
	}
	.tone-navy {
		--tone: var(--tone-navy);
		--soft: var(--tone-navy-soft);
	}
	.tone-sky {
		--tone: var(--tone-sky);
		--soft: var(--tone-sky-soft);
	}
	.tone-green {
		--tone: var(--tone-green);
		--soft: var(--tone-green-soft);
	}
	.tone-orange {
		--tone: var(--tone-orange);
		--soft: var(--tone-orange-soft);
	}
	.tone-purple {
		--tone: var(--tone-purple);
		--soft: var(--tone-purple-soft);
	}
	a:hover {
		background: var(--primary-soft);
		color: var(--ink-strong);
	}
	/* The current page is shown by weight and a filled background, not colour alone. */
	a[aria-current='page'] {
		background: var(--soft);
		color: var(--ink-strong);
		font-weight: 800;
	}
	a[aria-current='page'] .icon {
		background: var(--tone);
		color: var(--surface);
	}
	@media (forced-colors: active) {
		a[aria-current='page'] {
			outline: 2px solid Highlight;
		}
	}
</style>
