<script lang="ts">
	import type { Snippet } from 'svelte';
	import Info from '@lucide/svelte/icons/info';
	import Modal from './Modal.svelte';

	/**
	 * One result number with its name, unit and a plain meaning, such as "On average the
	 * prediction misses by 30 mW". `more` adds a "What does this mean?" button that opens a modal.
	 */
	type Props = {
		name: string;
		value: string;
		unit?: string;
		meaning: string;
		more?: Snippet;
	};
	let { name, value, unit, meaning, more }: Props = $props();
</script>

<div class="tile">
	<dt>
		{name}
		{#if more}
			<Modal
				title="What does {name} mean?"
				triggerClass="icon-button info"
				triggerLabel="What does {name} mean?"
			>
				{#snippet trigger()}<Info aria-hidden="true" size={18} />{/snippet}
				{@render more()}
			</Modal>
		{/if}
	</dt>
	<dd class="value">
		{value}{#if unit}<span class="unit">{unit}</span>{/if}
	</dd>
	<dd class="meaning">{meaning}</dd>
</div>

<style>
	.tile {
		display: grid;
		gap: var(--space-1);
		align-content: start;
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--glass-border);
		border-radius: var(--radius);
		background: var(--glass);
	}
	dt {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		font-weight: 700;
		color: var(--ink-strong);
	}
	dd {
		margin: 0;
	}
	.value {
		font-family: var(--font-heading);
		font-size: var(--step-2);
		font-weight: 700;
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
		color: var(--ink-strong);
	}
	.unit {
		margin-inline-start: 0.25em;
		font-size: var(--step-0);
		font-weight: 600;
		color: var(--muted);
	}
	.meaning {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.tile :global(.info) {
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		margin: calc(-1 * var(--space-2));
	}
</style>
