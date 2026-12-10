<script lang="ts">
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
	import FolderGit from '@lucide/svelte/icons/folder-git-2';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import ExternalLink from '#lib/components/ui/ExternalLink.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { glossary } from '#lib/content/glossary.ts';
	import { DRIVE_FOLDER, LABS_FOLDER, labs, learning, papers } from '#lib/content/resources.ts';

	const link = pages[6];
	const sections = [
		{ id: 'labs', title: 'Slides and lab notebooks' },
		{ id: 'reading', title: 'Further reading' },
		{ id: 'glossary', title: 'Glossary' }
	];

	const terms = Object.entries(glossary)
		.map(([id, entry]) => ({ id, ...entry }))
		.sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
	const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
</script>

<Page {link} {sections}>
	{#snippet lead()}
		<p>
			The slides, four lab notebooks to practise with, papers and courses to read next, and every
			term used on this site.
		</p>
	{/snippet}

	<Section id="labs" title="Slides and lab notebooks">
		<p>
			The shared folder holds the slides and the lab notebooks. The labs run in Google Colab, so you
			only need a browser and a Google account. Each lab link below opens the notebook in Colab.
			Save your own copy (File, then Save a copy in Drive) before you change it. The notebooks use
			the same simulated data as this site.
		</p>
		<p class="folder-link">
			<LinkButton href={DRIVE_FOLDER} external icon={FolderOpen}>
				Open the slides and labs folder
			</LinkButton>
			<LinkButton href={LABS_FOLDER} external variant="secondary" icon={FolderGit}>
				Lab files on GitHub
			</LinkButton>
		</p>
		<h3>Labs</h3>
		<ul class="link-list">
			{#each labs as lab (lab.id)}
				<li>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a link to another site -->
					<a href={lab.href} target="_blank" rel="noopener noreferrer">
						<span class="lab-name">{lab.name}: {lab.title}</span>
						<span class="lab-summary">{lab.summary}</span>
						<ExternalLinkIcon aria-hidden="true" size={18} />
						<span class="visually-hidden">(opens in a new tab)</span>
					</a>
				</li>
			{/each}
		</ul>
	</Section>

	<Section id="reading" title="Further reading">
		<h3>Papers on ML in hardware and systems</h3>
		<ul class="reading">
			{#each papers as r (r.url)}
				<li>
					<ExternalLink href={r.url}>{r.title}</ExternalLink>
					<span class="source">{r.source}</span>
					<span>{r.note}</span>
				</li>
			{/each}
		</ul>
		<h3>Courses and books</h3>
		<ul class="reading">
			{#each learning as r (r.url)}
				<li>
					<ExternalLink href={r.url}>{r.title}</ExternalLink>
					<span class="source">{r.source}</span>
					<span>{r.note}</span>
				</li>
			{/each}
		</ul>
	</Section>

	<Section id="glossary" title="Glossary">
		<p>The {terms.length} terms this site uses, in A to Z order.</p>
		<dl class="glossary">
			{#each terms as t (t.id)}
				<div id="term-{t.id}">
					<dt>{capital(t.term)}</dt>
					<dd>{t.definition}</dd>
				</div>
			{/each}
		</dl>
	</Section>
</Page>

<style>
	.folder-link {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	/* A plain list split by thin lines; the whole row is the link. */
	.link-list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--line);
	}
	.link-list li {
		border-block-end: 1px solid var(--line);
	}
	.link-list a {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0 var(--space-3);
		padding: var(--space-3) var(--space-2);
		color: var(--ink);
		text-decoration: none;
		transition: background-color var(--dur-fast) var(--ease);
	}
	.link-list a:hover {
		background: var(--tone-sky-soft);
	}
	.link-list a:hover .lab-name {
		text-decoration: underline;
	}
	.link-list :global(svg) {
		grid-column: 2;
		grid-row: 1 / span 2;
		align-self: center;
		color: var(--tone-sky);
	}
	.lab-name {
		font-weight: 700;
		color: var(--tone-sky);
	}
	.lab-summary {
		font-size: var(--step--1);
		color: var(--muted);
	}
	.reading {
		display: grid;
		gap: var(--space-4);
		padding: 0;
		list-style: none;
	}
	.reading li {
		display: grid;
		gap: var(--space-1);
	}
	.reading :global(a) {
		font-weight: 700;
	}
	.source {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.glossary {
		margin: 0;
	}
	.glossary div {
		padding-block: var(--space-3);
		border-block-end: 1px solid var(--line);
		break-inside: avoid;
	}
	/* Two columns on wide screens, read down then across, so A to Z still flows. */
	@media (width >= 64rem) {
		.glossary {
			columns: 2;
			column-gap: var(--space-6);
		}
	}
	dt {
		font-weight: 700;
		color: var(--ink-strong);
	}
	dd {
		margin: 0;
	}
</style>
