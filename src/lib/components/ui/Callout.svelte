<script lang="ts">
	import type { Snippet } from 'svelte';
	import Lightbulb from '@lucide/svelte/icons/lightbulb';
	import Info from '@lucide/svelte/icons/info';
	import TriangleAlert from '@lucide/svelte/icons/triangle-exclamation-point';
	import Cpu from '@lucide/svelte/icons/cpu';

	/** A highlighted note. The kind is named in text, not only shown by colour and icon. */
	type Kind = 'note' | 'tip' | 'warning' | 'engineering';
	let {
		kind = 'note',
		title,
		children
	}: { kind?: Kind; title?: string; children: Snippet } = $props();

	const meta = {
		note: { icon: Info, label: 'Note' },
		tip: { icon: Lightbulb, label: 'Tip' },
		warning: { icon: TriangleAlert, label: 'Watch out' },
		engineering: { icon: Cpu, label: 'In engineering' }
	} as const;
	let Icon = $derived(meta[kind].icon);
</script>

<aside class={['callout', `kind-${kind}`]} aria-label={title ?? meta[kind].label}>
	<span class="icon" aria-hidden="true"><Icon size={20} /></span>
	<div class="text">
		<p class="title">{title ?? meta[kind].label}</p>
		<div class="body">{@render children()}</div>
	</div>
</aside>

<style>
	.callout {
		--tone: var(--primary);
		--tone-soft: var(--primary-soft);
		display: grid;
		grid-template-columns: auto 1fr;
		gap: var(--space-3);
		padding: var(--space-4);
		border-radius: var(--radius);
		border: 1px solid var(--line);
		background: var(--tone-soft);
	}
	.kind-tip {
		--tone: var(--success);
		--tone-soft: var(--success-soft);
	}
	.kind-warning {
		--tone: var(--danger);
		--tone-soft: var(--danger-soft);
	}
	.kind-engineering {
		--tone: var(--accent-text);
		--tone-soft: var(--accent-soft);
	}
	.icon {
		color: var(--tone);
		padding-block-start: 0.2rem;
	}
	.title {
		font-weight: 800;
		color: var(--ink-strong);
	}
	.body {
		display: grid;
		gap: var(--space-2);
	}
</style>
