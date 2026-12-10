<script lang="ts">
	import type { Snippet } from 'svelte';
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { siteName, siteOrigin, type PageLink } from '#lib/content/pages.ts';
	import { pageHref } from '#lib/paths.ts';
	import SectionMenu, { type SectionLink } from './SectionMenu.svelte';
	import PrevNext from './PrevNext.svelte';

	let {
		link,
		sections = [],
		noindex = false,
		heading,
		wide = false,
		lead,
		header,
		children
	}: {
		link: PageLink;
		/** Text of the h1 when it should differ from the page title, as on the home page. */
		heading?: string;
		sections?: SectionLink[];
		/** A wider content column, for tools such as the playground. */
		wide?: boolean;
		noindex?: boolean;
		lead?: Snippet;
		/** Replaces the whole page header, as for the home page hero. It must contain the h1. */
		header?: Snippet;
		children: Snippet;
	} = $props();

	// Links may be relative while prerendering, so resolve them against this page's URL.
	const absolute = (href: string) => siteOrigin + new URL(href, page.url.href).pathname;
	let fullTitle = $derived(link.path === '' ? siteName : `${link.title} · ${siteName}`);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={link.description} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={link.description} />
	<meta property="og:url" content={absolute(pageHref(link.path))} />
	<meta property="og:image" content={absolute(asset('social.png'))} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="Machine learning overview: simple explanations, interactive examples and a playground."
	/>
	<meta name="twitter:card" content="summary_large_image" />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{/if}
</svelte:head>

<div class="page" class:has-sections={sections.length > 0} class:wide>
	<div class="content">
		<header class="page-header">
			{#if header}
				{@render header()}
			{:else}
				<h1>{heading ?? link.title}</h1>
				{#if lead}
					<div class="lead">{@render lead()}</div>
				{/if}
			{/if}
		</header>
		{#if sections.length > 0}
			<div class="section-menu-narrow">
				<SectionMenu {sections} variant="narrow" />
			</div>
		{/if}
		<div class="body">
			{@render children()}
		</div>
		<PrevNext path={link.path} />
	</div>
	{#if sections.length > 0}
		<div class="section-menu-wide">
			<SectionMenu {sections} variant="wide" />
		</div>
	{/if}
</div>

<style>
	/* The content column fills the space between the two side menus, up to a readable width.
	   Pages without a section menu (the home page) use all of the width. */
	.page {
		display: grid;
		gap: var(--space-6);
		grid-template-columns: minmax(0, 1fr);
	}
	.content {
		inline-size: 100%;
		max-inline-size: var(--content-width);
		margin-inline: auto;
	}
	.page:not(.has-sections) .content {
		max-inline-size: none;
	}
	.page.wide {
		--content-width: 76rem;
	}
	@media (width >= 80rem) {
		.page.has-sections {
			grid-template-columns: minmax(0, 1fr) 13rem;
		}
	}
	.page-header {
		display: grid;
		gap: var(--space-3);
		padding-block: var(--space-5) var(--space-4);
	}
	.body {
		display: grid;
		gap: var(--space-7);
	}
	@media (width >= 80rem) {
		.section-menu-narrow {
			display: none;
		}
	}
	@media (width < 80rem) {
		.section-menu-wide {
			display: none;
		}
	}
	.section-menu-wide {
		padding-block-start: var(--space-5);
	}
</style>
