<script lang="ts">
	import Shuffle from '@lucide/svelte/icons/shuffle';
	import Slider from '#lib/components/ui/Slider.svelte';

	/**
	 * Train/test split. 100 squares, one per chip. The slider sets the test share;
	 * Shuffle deals the squares again at random. Test squares have a dot pattern as well as a colour.
	 */
	const total = 100;
	let testShare = $state(20);
	/** rank[i] is the place of square i in the shuffled order; the first ones go to the test set. */
	let rank = $state(shuffled());
	let testCount = $derived(Math.round((testShare / 100) * total));
	let deals = $state(0);

	function shuffled(): number[] {
		const order = Array.from({ length: total }, (_, i) => i);
		for (let i = order.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[order[i], order[j]] = [order[j], order[i]];
		}
		const ranks: number[] = [];
		order.forEach((square, place) => (ranks[square] = place));
		return ranks;
	}

	function shuffle() {
		rank = shuffled();
		deals++;
	}
</script>

<div class="split">
	<div
		class="grid"
		role="img"
		aria-label="{total} chips: {total -
			testCount} in the training set and {testCount} in the test set, picked at random."
	>
		{#each rank as place, i (i)}
			<span class="square" class:test={place < testCount}></span>
		{/each}
	</div>

	<div class="legend">
		<p>
			<span class="swatch train" aria-hidden="true"></span> Training set: {total - testCount} chips
		</p>
		<p><span class="swatch test" aria-hidden="true"></span> Test set: {testCount} chips</p>
	</div>
	<div class="controls">
		<Slider
			label="Test share"
			bind:value={testShare}
			min={10}
			max={40}
			step={5}
			format={(v) => `${v} %`}
		/>
		<button type="button" class="button button-secondary" onclick={shuffle}>
			<Shuffle aria-hidden="true" size={18} /> Shuffle
		</button>
	</div>
	<p class="visually-hidden" role="status">
		{deals > 0 ? `Shuffled. ` : ''}{total - testCount} training and {testCount} test chips.
	</p>
</div>

<style>
	.split {
		display: grid;
		gap: var(--space-4);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-4);
	}
	.controls > :global(:first-child) {
		flex: 1 1 14rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(10, 1fr);
		gap: 4px;
		inline-size: min(100%, 26rem);
	}
	.square {
		aspect-ratio: 1;
		border-radius: 3px;
		background-color: var(--data-1);
		transition: background-color var(--dur) var(--ease);
	}
	/* Test squares: second series colour plus a dot pattern, so colour is not the only cue. */
	.test,
	.swatch.test {
		background-color: var(--data-2);
		background-image: radial-gradient(circle, var(--surface) 22%, transparent 26%);
		background-size: 50% 50%;
	}
	.swatch.train {
		background-color: var(--data-1);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
	}
	.legend p {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: 600;
	}
	.swatch {
		inline-size: 1.25rem;
		block-size: 1.25rem;
		border-radius: 3px;
	}
	@media (forced-colors: active) {
		.square,
		.swatch {
			forced-color-adjust: none;
			background-color: CanvasText;
		}
		.test,
		.swatch.test {
			background-color: Canvas;
			border: 2px solid CanvasText;
			background-image: none;
		}
	}
</style>
