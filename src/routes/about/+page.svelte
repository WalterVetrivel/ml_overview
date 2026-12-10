<script lang="ts">
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import ExternalLink from '#lib/components/ui/ExternalLink.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { COLLEGE, DEPARTMENT, GITHUB, LINKEDIN, REPOSITORY } from '#lib/content/resources.ts';
	import avif320 from '#lib/assets/images/walter-320.avif';
	import avif640 from '#lib/assets/images/walter-640.avif';
	import webp320 from '#lib/assets/images/walter-320.webp';
	import webp640 from '#lib/assets/images/walter-640.webp';
	import jpg320 from '#lib/assets/images/walter-320.jpg';
	import jpg640 from '#lib/assets/images/walter-640.jpg';

	const link = pages[7];
	const sections = [
		{ id: 'author', title: 'About the author' },
		{ id: 'site', title: 'About this site' },
		{ id: 'how-built', title: 'How it was built' }
	];
</script>

<Page {link} {sections}>
	<div class="narrow">
		<Section id="author" title="About the author">
			<div class="profile glass">
				<picture>
					<source type="image/avif" srcset="{avif320} 320w, {avif640} 640w" sizes="8rem" />
					<source type="image/webp" srcset="{webp320} 320w, {webp640} 640w" sizes="8rem" />
					<img
						src={jpg320}
						srcset="{jpg320} 320w, {jpg640} 640w"
						sizes="8rem"
						width="320"
						height="320"
						alt="Walter Vetrivel S"
						loading="lazy"
						decoding="async"
					/>
				</picture>
				<div class="who">
					<h3>Walter Vetrivel S</h3>
					<p class="role">
						<span>
							Assistant Professor,
							<ExternalLink href={DEPARTMENT}>Department of CSE</ExternalLink>
						</span>
						<ExternalLink href={COLLEGE}>Knowledge Institute of Technology, Salem</ExternalLink>
					</p>
					<div class="links">
						<LinkButton href={LINKEDIN} external variant="secondary" size="small">
							LinkedIn
						</LinkButton>
						<LinkButton href={GITHUB} external variant="secondary" size="small">GitHub</LinkButton>
					</div>
				</div>
			</div>
			<p>
				Walter teaches <strong>Computer Science and Engineering</strong> at
				<strong>Knowledge Institute of Technology, Salem</strong>. His subjects include
				<strong>Foundations of AI and ML</strong>, Database Management System, and Object-oriented
				Programming using C++.
			</p>
			<p>
				He has completed NPTEL's <strong>Cybersecurity and Privacy</strong> and
				<strong>Introduction to Machine Learning</strong> courses from IIT Madras, in the
				<strong>top 1 %</strong> of candidates.
			</p>
			<p>
				Before joining KIOT, he taught IT and management subjects at the
				<strong>University of Canberra</strong>, Australia. There he earned a
				<strong>Master of IT and Systems</strong> and the
				<strong>WIPRO Outstanding Graduate</strong> award.
			</p>
			<p>
				He is interested in <strong>AI</strong> and <strong>cybersecurity</strong>, and he enjoys UI
				design and building web applications. His main passions are <strong>theology</strong>,
				<strong>technology</strong> and <strong>teaching</strong>.
			</p>
		</Section>

		<Section id="site" title="About this site">
			<p>
				This site is a short, reusable introduction to <strong>machine learning</strong>. It goes
				with talks and workshops on the topic, and covers the same ideas as the slides in more
				depth, with examples you can try. The examples come from everyday life and from electronics,
				embedded systems and chip design.
			</p>
			<p>
				It is made in the
				<ExternalLink href={DEPARTMENT}>
					Department of Computer Science and Engineering
				</ExternalLink>, Knowledge Institute of Technology, Salem.
			</p>
			<p>
				It is for <strong>teachers, engineers and students who are new to machine learning</strong>.
				You do not need to know how to code to use it.
			</p>
			<p>
				All data on this site is <strong>simulated</strong>. It comes from the same notebooks as the
				labs, and no real chip or board was measured.
			</p>
		</Section>

		<Section id="how-built" title="How it was built">
			<ul>
				<li>
					The pages are built with SvelteKit and served as plain files from GitHub Pages. There is
					no server and no database.
				</li>
				<li>
					The models are small programs written for this site in TypeScript. They run in your
					browser, and their results are checked against scikit-learn.
				</li>
				<li>
					The site has no tracking, no cookies and no adverts, and it sends your data nowhere.
				</li>
				<li>It was built with the help of Claude Code, an AI coding assistant.</li>
			</ul>
			<p><ExternalLink href={REPOSITORY}>See the source code on GitHub</ExternalLink></p>
		</Section>
	</div>
</Page>

<style>
	/* The page keeps to a comfortable reading width. */
	.narrow {
		display: grid;
		gap: inherit;
		max-inline-size: 40rem;
	}
	/* As wide as its content needs, not the whole column. */
	.profile {
		display: grid;
		gap: var(--space-4) var(--space-5);
		align-items: center;
		inline-size: fit-content;
		max-inline-size: 100%;
		padding: var(--space-4) var(--space-5);
	}
	@media (width >= 36rem) {
		.profile {
			grid-template-columns: 8rem auto;
		}
	}
	img {
		inline-size: 8rem;
		block-size: 8rem;
		border-radius: var(--radius);
		object-fit: cover;
	}
	.who {
		display: grid;
		gap: var(--space-2);
	}
	h3 {
		font-size: var(--step-2);
	}
	/* Designation and department on the first line, the institution on the next. */
	.role {
		display: grid;
		gap: var(--space-1);
		color: var(--muted);
		font-size: var(--step--1);
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-start: var(--space-2);
	}
</style>
