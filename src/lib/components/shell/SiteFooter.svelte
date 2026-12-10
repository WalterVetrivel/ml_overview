<script lang="ts">
	import logoPng from '#lib/assets/images/kiot-logo.png';
	import logoWebp from '#lib/assets/images/kiot-logo.webp';
	import { pageHref } from '#lib/paths.ts';
	import { siteName } from '#lib/content/pages.ts';
	import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
	import ExternalLink from '#lib/components/ui/ExternalLink.svelte';
	import { COLLEGE, DEPARTMENT, REPOSITORY } from '#lib/content/resources.ts';

	const year = 2026;
</script>

<footer class="site-footer">
	<div class="inner">
		<div class="site-about">
			<p>
				<strong class="site-title">A short introduction to machine learning</strong>, with examples
				from electronics, embedded systems and chip design.
			</p>
			<p>
				Made by Walter Vetrivel S,
				<ExternalLink href={DEPARTMENT}>
					Department of Computer Science and Engineering
				</ExternalLink>.
			</p>
		</div>
		<div class="institute">
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a link to another site -->
			<a class="logo-link" href={COLLEGE} target="_blank" rel="noopener noreferrer">
				<picture>
					<source srcset={logoWebp} type="image/webp" />
					<img src={logoPng} alt="" width="352" height="64" loading="lazy" decoding="async" />
				</picture>
				<span class="college-name">
					Knowledge Institute of Technology, Salem<ExternalLinkIcon
						aria-hidden="true"
						size={14}
					/><span class="visually-hidden">(opens in a new tab)</span>
				</span>
			</a>
		</div>
		<div class="meta">
			<p>All data on this site is simulated for teaching.</p>
			<ul class="links">
				<li>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a link to another site -->
					<a href={REPOSITORY} rel="noopener noreferrer"> Source code on GitHub </a>
				</li>
				<li>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
					<a href={pageHref('about/')}>About this site</a>
				</li>
			</ul>
			<p class="small">© {year} Walter Vetrivel S · {siteName} · MIT licence</p>
		</div>
	</div>
</footer>

<style>
	.site-footer {
		margin-block-start: var(--space-8);
		border-block-start: 1px solid var(--line);
		background: light-dark(rgb(255 255 255 / 0.5), rgb(8 9 12 / 0.5));
	}
	/* Three equal columns on wide screens: the site, the college, then the links. */
	.inner {
		display: grid;
		gap: var(--space-5) var(--space-6);
		align-items: center;
		max-inline-size: 80rem;
		margin-inline: auto;
		/* Extra room at the bottom so the floating buttons do not cover the last line. */
		padding: var(--space-6) var(--space-4) calc(var(--space-7) + 3.5rem);
		font-size: var(--step--1);
		color: var(--muted);
	}
	@media (width >= 64rem) {
		.inner {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.site-about {
		display: grid;
		gap: var(--space-2);
		max-inline-size: 26rem;
	}
	.site-about p {
		margin: 0;
	}
	/* The magenta from the home page heading. */
	.site-title {
		color: light-dark(#b0127a, #ff7ad1);
	}
	/* On narrow screens the college comes first. */
	.institute {
		order: -1;
	}
	/* In the middle column, the logo and the name are centred. */
	@media (width >= 64rem) {
		.institute {
			order: 0;
			justify-self: center;
		}
		.logo-link {
			justify-items: center;
			text-align: center;
		}
	}
	/* The logo and the name form one link to the college website. */
	.logo-link {
		display: grid;
		gap: var(--space-2);
		inline-size: fit-content;
		border-radius: var(--radius);
		color: var(--ink-strong);
		font-weight: 600;
		text-decoration: none;
	}
	.college-name {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.logo-link:hover picture {
		border-color: var(--primary);
	}
	.logo-link:hover .college-name {
		color: var(--primary);
	}
	/* The logo has dark text, so it always sits on a white panel. */
	picture {
		display: block;
		inline-size: fit-content;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		background: #fff;
		border: 1px solid var(--line);
	}
	img {
		display: block;
		inline-size: 18rem;
		max-inline-size: 100%;
		block-size: auto;
	}
	.meta {
		display: grid;
		gap: var(--space-2);
	}
	.meta p {
		margin: 0;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.links a {
		display: inline-block;
		padding-block: var(--space-1);
		font-weight: 600;
	}
	.small {
		font-size: 0.8125rem;
	}
</style>
