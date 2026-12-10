<script lang="ts">
	import Repeat from '@lucide/svelte/icons/repeat';
	import Modal from '#lib/components/ui/Modal.svelte';
	import { workflow, type WorkflowStep } from '#lib/content/workflow.ts';

	/**
	 * The eight steps of an ML project, drawn as a loop (deck slide 12). On wide screens the steps
	 * sit on a circle: choose one to see its details below. Step 1 is chosen at the start.
	 * Arrow keys move between steps. On narrow screens the same steps are an accordion.
	 */
	const id = $props.id();
	let selected = $state(workflow[0].id);
	/** The step that takes part in the tab order (roving tab index). */
	let focusIndex = $state(0);
	let current = $derived(workflow.find((s) => s.id === selected));
	let buttons: HTMLButtonElement[] = $state([]);

	// Places each step on the circle with a custom property (no inline styles).
	function place(index: number) {
		return (el: HTMLElement) => {
			el.style.setProperty('--i', String(index));
		};
	}

	function choose(index: number) {
		focusIndex = index;
		selected = workflow[index].id;
	}

	function onkeydown(event: KeyboardEvent) {
		const last = workflow.length - 1;
		let next: number;
		switch (event.key) {
			case 'ArrowRight':
			case 'ArrowDown':
				next = focusIndex === last ? 0 : focusIndex + 1;
				break;
			case 'ArrowLeft':
			case 'ArrowUp':
				next = focusIndex === 0 ? last : focusIndex - 1;
				break;
			case 'Home':
				next = 0;
				break;
			case 'End':
				next = last;
				break;
			default:
				return;
		}
		event.preventDefault();
		focusIndex = next;
		buttons[next]?.focus();
	}
</script>

{#snippet details(step: WorkflowStep)}
	<p>{step.what}</p>
	<dl class="examples">
		<div>
			<dt>Example: house prices</dt>
			<dd>{step.house}</dd>
		</div>
		<div>
			<dt>Example: engineering</dt>
			<dd>{step.engineering}</dd>
		</div>
	</dl>
	{#if step.id === 'evaluate'}
		<p class="loop-note">
			<Repeat aria-hidden="true" size={18} />
			If the results are not good enough, go back: collect more data, clean it again or try other features.
		</p>
	{/if}
	<div>
		<Modal title={step.title} triggerClass="button button-secondary button-small" panel>
			{#snippet trigger()}More about this step<span class="visually-hidden">
					: {step.title}
				</span>{/snippet}
			{#each step.more as paragraph, i (i)}
				<p>{paragraph}</p>
			{/each}
		</Modal>
	</div>
{/snippet}

<div class="workflow">
	<div class="wide">
		<div
			class="loop"
			role="group"
			aria-label="Steps of an ML project. Use the arrow keys to move between steps."
		>
			<svg class="ring" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
				<defs>
					<marker
						id="{id}-arrow"
						viewBox="0 0 10 10"
						refX="5"
						refY="5"
						markerWidth="4"
						markerHeight="4"
						orient="auto-start-reverse"
					>
						<path d="M0 0 L10 5 L0 10 z" />
					</marker>
				</defs>
				<!-- Eight arcs between the steps, each ending in an arrow head. -->
				{#each workflow as step, i (step.id)}
					{@const a1 = ((i * 45 - 90 + 12) * Math.PI) / 180}
					{@const a2 = (((i + 1) * 45 - 90 - 12) * Math.PI) / 180}
					<path
						d="M {50 + 38 * Math.cos(a1)} {50 + 38 * Math.sin(a1)} A 38 38 0 0 1 {50 +
							38 * Math.cos(a2)} {50 + 38 * Math.sin(a2)}"
						marker-end="url(#{id}-arrow)"
					/>
				{/each}
			</svg>
			<p class="hub" aria-hidden="true">Click any box<br />to reveal more</p>
			{#each workflow as step, i (step.id)}
				<button
					type="button"
					class="step"
					tabindex={i === focusIndex ? 0 : -1}
					aria-pressed={selected === step.id}
					aria-controls="{id}-panel"
					bind:this={buttons[i]}
					onclick={() => choose(i)}
					onfocus={() => (focusIndex = i)}
					{onkeydown}
					{@attach place(i)}
				>
					<span class="number" aria-hidden="true">{i + 1}</span>
					<span class="visually-hidden">Step {i + 1}: </span>{step.title}
				</button>
			{/each}
		</div>
		<div class="panel glass" id="{id}-panel" aria-live="polite">
			{#if current}
				<h3>{workflow.indexOf(current) + 1}. {current.title}</h3>
				{@render details(current)}
			{/if}
		</div>
	</div>

	<ol class="narrow">
		{#each workflow as step, i (step.id)}
			<li>
				<details name="{id}-steps" class="glass">
					<summary><span class="number" aria-hidden="true">{i + 1}</span>{step.title}</summary>
					<div class="details-body">{@render details(step)}</div>
				</details>
			</li>
		{/each}
	</ol>
</div>

<style>
	.workflow {
		container-type: inline-size;
	}
	.narrow {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.wide {
		display: none;
	}
	@container (width >= 40rem) {
		.narrow {
			display: none;
		}
		.wide {
			display: grid;
			gap: var(--space-5);
		}
	}
	/* Loop and details side by side, so the details are in view without scrolling. */
	@container (width >= 50rem) {
		.wide {
			grid-template-columns: 30rem minmax(0, 1fr);
			align-items: center;
		}
		.loop {
			--r: 13rem;
		}
	}

	/* The loop */
	.loop {
		--r: 15rem;
		position: relative;
		inline-size: 100%;
		block-size: calc(2 * var(--r) + 4rem);
	}
	.ring {
		position: absolute;
		inset-block-start: 2rem;
		inset-inline-start: calc(50% - var(--r));
		inline-size: calc(2 * var(--r));
		block-size: calc(2 * var(--r));
		overflow: visible;
		fill: none;
		stroke: var(--muted);
		stroke-width: 0.6;
	}
	.ring marker path {
		fill: var(--muted);
		stroke: none;
	}
	.hub {
		position: absolute;
		inset: 50% auto auto 50%;
		translate: -50% -50%;
		margin: 0;
		font-family: var(--font-heading);
		font-weight: 600;
		text-align: center;
		color: var(--muted);
	}
	.step {
		--angle: calc(var(--i) * 45deg - 90deg);
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 50%;
		/* Rings are drawn at 76% of the circle; steps sit on it. */
		translate: calc(-50% + cos(var(--angle)) * var(--r) * 0.76)
			calc(-50% + sin(var(--angle)) * var(--r) * 0.76);
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		inline-size: 9.5rem;
		min-block-size: 2.75rem;
		padding: var(--space-2) var(--space-3);
		border: 1px solid var(--glass-border);
		border-radius: var(--radius);
		background: var(--glass-solid);
		box-shadow: var(--shadow);
		font-family: var(--font-body);
		font-size: var(--step--1);
		font-weight: 600;
		line-height: 1.25;
		text-align: start;
		color: var(--ink-strong);
		cursor: pointer;
		transition:
			background-color var(--dur-fast) var(--ease),
			border-color var(--dur-fast) var(--ease),
			box-shadow var(--dur-fast) var(--ease);
	}
	.step:hover {
		border-color: var(--primary);
		box-shadow: var(--shadow-raised);
	}
	/* Solid, so the ring's arrows do not show through. */
	.step[aria-pressed='true'] {
		border-color: var(--primary);
		background: color-mix(in srgb, var(--primary) 14%, var(--glass-solid));
		outline: 2px solid var(--primary);
	}
	.step:focus-visible {
		outline: 3px solid var(--primary);
		outline-offset: 3px;
	}
	.number {
		display: inline-grid;
		place-items: center;
		flex-shrink: 0;
		inline-size: 1.75rem;
		block-size: 1.75rem;
		border-radius: 50%;
		background: var(--primary);
		color: var(--on-primary);
		font-size: 0.8125rem;
		font-weight: 700;
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-5);
		min-block-size: 12rem;
		align-content: start;
	}

	/* Shared details */
	.examples {
		display: grid;
		gap: var(--space-2);
		margin: 0;
	}
	.examples div {
		display: grid;
		gap: 0;
	}
	.examples dt {
		font-size: var(--step--1);
		font-weight: 700;
		color: var(--tone-sky);
	}
	.examples dd {
		margin: 0;
	}
	.loop-note {
		display: flex;
		gap: var(--space-2);
		align-items: start;
	}
	.loop-note :global(svg) {
		flex-shrink: 0;
		margin-block-start: 0.2em;
	}

	/* Accordion for narrow screens */
	details {
		padding: 0;
	}
	summary {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-block-size: 2.75rem;
		padding: var(--space-3) var(--space-4);
		list-style: none;
		font-weight: 700;
		color: var(--ink-strong);
		cursor: pointer;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	/* Chevron right before the label: points to the inline end when closed, down when open. */
	summary::before {
		content: '';
		flex-shrink: 0;
		inline-size: 0.5rem;
		block-size: 0.5rem;
		/* Physical sides on purpose: the rotation sets the direction. */
		border-right: 2px solid currentColor;
		border-bottom: 2px solid currentColor;
		rotate: -45deg;
		transition: rotate calc(var(--dur) * var(--move)) var(--ease);
	}
	summary:dir(rtl)::before {
		rotate: 135deg;
	}
	details[open] > summary::before {
		rotate: 45deg;
	}
	summary:focus-visible {
		outline-offset: -3px;
	}
	details::details-content {
		interpolate-size: allow-keywords;
		overflow: clip;
		contain: layout;
		transition:
			block-size calc(var(--dur) * var(--move)) var(--ease),
			content-visibility calc(var(--dur) * var(--move)) allow-discrete;
	}
	details:not([open])::details-content {
		block-size: 0;
	}
	.details-body {
		display: grid;
		gap: var(--space-3);
		padding: 0 var(--space-4) var(--space-4);
	}
</style>
