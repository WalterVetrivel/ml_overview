<script lang="ts">
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { motionAllowed } from '#lib/client/settings.svelte.ts';
	import Toast from '#lib/components/ui/Toast.svelte';

	/**
	 * "Clean the chip test log". Twelve chip records with four problems: an empty
	 * row, two repeated rows, a voltage typed in mV and an impossible activity value. Each button
	 * fixes one problem. Rows that change flash first, then leave or update.
	 */
	type Row = {
		key: string;
		id: string;
		volts: number | null;
		clock: number | null;
		temp: number | null;
		activity: number | null;
		power: number | null;
		result: 'Pass' | 'Fail' | null;
	};
	type StepId = 'empty' | 'repeats' | 'units' | 'impossible';

	// Based on the first rows of data/chips.csv, with the problems added on purpose.
	const messy: Row[] = [
		{
			key: 'a',
			id: 'C001',
			volts: 1.11,
			clock: 650,
			temp: 25,
			activity: 55,
			power: 907.9,
			result: 'Pass'
		},
		{
			key: 'b',
			id: 'C002',
			volts: 980,
			clock: 750,
			temp: 28,
			activity: 35,
			power: 557.1,
			result: 'Pass'
		},
		{
			key: 'c',
			id: 'C003',
			volts: 1.14,
			clock: 750,
			temp: 42,
			activity: 60,
			power: 1105.8,
			result: 'Pass'
		},
		{
			key: 'd',
			id: 'C004',
			volts: 1.08,
			clock: 300,
			temp: 96,
			activity: 50,
			power: 483.7,
			result: 'Pass'
		},
		{
			key: 'e',
			id: 'C005',
			volts: null,
			clock: null,
			temp: null,
			activity: null,
			power: null,
			result: null
		},
		{
			key: 'f',
			id: 'C006',
			volts: 1.19,
			clock: 600,
			temp: 82,
			activity: 55,
			power: 1117.3,
			result: 'Pass'
		},
		{
			key: 'g',
			id: 'C006',
			volts: 1.19,
			clock: 600,
			temp: 82,
			activity: 55,
			power: 1117.3,
			result: 'Pass'
		},
		{
			key: 'h',
			id: 'C007',
			volts: 1.1,
			clock: 400,
			temp: 58,
			activity: 35,
			power: 388.6,
			result: 'Pass'
		},
		{
			key: 'i',
			id: 'C008',
			volts: 1.11,
			clock: 550,
			temp: 39,
			activity: 150,
			power: 669.5,
			result: 'Pass'
		},
		{
			key: 'j',
			id: 'C009',
			volts: 0.85,
			clock: 900,
			temp: 55,
			activity: 25,
			power: 353.2,
			result: 'Fail'
		},
		{
			key: 'k',
			id: 'C009',
			volts: 0.85,
			clock: 900,
			temp: 55,
			activity: 25,
			power: 353.2,
			result: 'Fail'
		},
		{
			key: 'l',
			id: 'C011',
			volts: 0.95,
			clock: 800,
			temp: 87,
			activity: 40,
			power: 711.3,
			result: 'Fail'
		}
	];

	const columns = [
		{ key: 'id', label: 'Chip' },
		{ key: 'volts', label: 'Voltage (V)' },
		{ key: 'clock', label: 'Clock (MHz)' },
		{ key: 'temp', label: 'Temp. (°C)' },
		{ key: 'activity', label: 'Activity (%)' },
		{ key: 'power', label: 'Power (mW)' },
		{ key: 'result', label: 'Result' }
	] as const;

	const values = (r: Row) => [r.volts, r.clock, r.temp, r.activity, r.power, r.result];
	const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

	/** Each step: which rows it touches, and what it does to the table. */
	const steps: {
		id: StepId;
		label: string;
		find: (rows: Row[]) => string[];
		apply: (rows: Row[], keys: string[]) => Row[];
		note: (count: number) => string;
	}[] = [
		{
			id: 'empty',
			label: 'Remove empty rows',
			find: (rows) => rows.filter((r) => values(r).every((v) => v === null)).map((r) => r.key),
			apply: (rows, keys) => rows.filter((r) => !keys.includes(r.key)),
			note: (n) =>
				`Removed ${plural(n, 'empty row')}. A row with no values cannot teach the model anything.`
		},
		{
			id: 'repeats',
			label: 'Remove repeats',
			find: (rows) => {
				const seen: string[] = [];
				return rows
					.filter((r) => {
						const sig = JSON.stringify([r.id, ...values(r)]);
						if (seen.includes(sig)) return true;
						seen.push(sig);
						return false;
					})
					.map((r) => r.key);
			},
			apply: (rows, keys) => rows.filter((r) => !keys.includes(r.key)),
			note: (n) =>
				`Removed ${plural(n, 'repeated row')}. Repeats make some chips count twice and skew the model.`
		},
		{
			id: 'units',
			label: 'Fix units',
			// No chip core runs above 5 V, so a value like 980 was typed in millivolts.
			find: (rows) => rows.filter((r) => r.volts !== null && r.volts > 5).map((r) => r.key),
			apply: (rows, keys) =>
				rows.map((r) =>
					keys.includes(r.key) && r.volts !== null ? { ...r, volts: r.volts / 1000 } : r
				),
			note: (n) =>
				`Changed ${plural(n, 'voltage')} from mV to V: 980 mV is 0.98 V. Mixed units make the same setting look like two different ones.`
		},
		{
			id: 'impossible',
			label: 'Remove impossible values',
			find: (rows) =>
				rows
					.filter((r) => r.activity !== null && (r.activity < 0 || r.activity > 100))
					.map((r) => r.key),
			apply: (rows, keys) => rows.filter((r) => !keys.includes(r.key)),
			note: (n) =>
				`Removed ${plural(n, 'row')} with an activity above 100 %, which cannot happen. It was probably a typing error.`
		}
	];

	let rows = $state<Row[]>(messy.map((r) => ({ ...r })));
	let done = $state<StepId[]>([]);
	let flashing = $state<string[]>([]);
	let busy = $state(false);
	let note = $state('');
	let timer: ReturnType<typeof setTimeout> | undefined;

	function run(step: (typeof steps)[number]) {
		if (busy || done.includes(step.id)) return;
		const keys = step.find(rows);
		const finish = () => {
			rows = step.apply(rows, keys);
			done = [...done, step.id];
			flashing = [];
			busy = false;
			note = `${step.note(keys.length)} ${plural(rows.length, 'row')} left.`;
		};
		if (keys.length === 0) {
			done = [...done, step.id];
			note = 'Nothing to change for this step.';
			return;
		}
		if (!motionAllowed()) return finish();
		busy = true;
		flashing = keys;
		timer = setTimeout(finish, 700);
	}

	function reset() {
		clearTimeout(timer);
		rows = messy.map((r) => ({ ...r }));
		done = [];
		flashing = [];
		busy = false;
		note = `Back to the raw log: ${plural(rows.length, 'row')}.`;
	}

	$effect(() => () => clearTimeout(timer));
	const id = $props.id();
</script>

<div class="clean-log">
	<div class="steps" role="group" aria-label="Cleaning steps">
		{#each steps as step, i (step.id)}
			<button
				type="button"
				class="button button-secondary button-small"
				aria-disabled={done.includes(step.id)}
				onclick={() => run(step)}
			>
				<span class="number" aria-hidden="true">{i + 1}</span>
				{step.label}
				{#if done.includes(step.id)}<span class="visually-hidden">(done)</span>{/if}
			</button>
		{/each}
		<button type="button" class="button button-ghost button-small" onclick={reset}>
			<RotateCcw aria-hidden="true" size={16} /> Start again
		</button>
	</div>

	<Toast message={note} />

	<!-- Focusable so keyboard users can scroll the table sideways. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="table-wrap glass" role="region" aria-labelledby="{id}-caption" tabindex="0">
		<table>
			<caption id="{id}-caption">
				Chip test log ({plural(rows.length, 'row')}). Try the steps in any order.
			</caption>
			<thead>
				<tr>
					{#each columns as col (col.key)}
						<th scope="col" class:numeric={col.key !== 'id' && col.key !== 'result'}>
							{col.label}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each rows as row (row.key)}
					<tr class:flash={flashing.includes(row.key)}>
						{#each columns as col (col.key)}
							{@const value = row[col.key]}
							<td class:numeric={col.key !== 'id' && col.key !== 'result'}>
								{#if value === null}
									<span class="empty">empty</span>
								{:else}
									{value}
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	.clean-log {
		display: grid;
		gap: var(--space-3);
	}
	/* The steps stay in view while the table scrolls past. */
	.steps {
		position: sticky;
		inset-block-start: calc(var(--topbar-height) + var(--space-2));
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		padding: var(--space-3);
		border: 1px solid var(--glass-border);
		border-radius: var(--radius);
		background: var(--glass-solid);
		box-shadow: var(--shadow);
	}
	/* aria-disabled rather than disabled, so focus stays on the button just pressed. */
	.steps :global(.button[aria-disabled='true']) {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.number {
		display: inline-grid;
		place-items: center;
		inline-size: 1.25rem;
		block-size: 1.25rem;
		border-radius: 50%;
		background: var(--primary-soft);
		font-size: 0.75rem;
		font-weight: 700;
	}
	.table-wrap {
		overflow-x: auto;
		max-inline-size: 100%;
	}
	table {
		inline-size: 100%;
		border-collapse: collapse;
		font-size: var(--step--1);
	}
	caption {
		padding: var(--space-3) var(--space-4);
		text-align: start;
		font-weight: 800;
		color: var(--ink-strong);
	}
	th,
	td {
		padding: var(--space-2) var(--space-4);
		text-align: start;
		border-block-start: 1px solid var(--line);
		white-space: nowrap;
	}
	th {
		font-family: var(--font-heading);
		font-weight: 600;
		color: var(--ink-strong);
		background: var(--primary-soft);
	}
	.numeric {
		text-align: end;
		font-variant-numeric: tabular-nums;
	}
	/* Rows about to change: a tint and a marker, not colour alone. */
	.flash {
		background: var(--accent-soft);
		box-shadow: inset 4px 0 0 var(--accent);
		animation: flash 700ms var(--ease) both;
	}
	@keyframes flash {
		50% {
			background: var(--accent-soft);
		}
		to {
			opacity: calc(1 - 0.6 * var(--move));
		}
	}
	.empty {
		padding: 0 var(--space-1);
		border: 1px dashed var(--danger);
		border-radius: var(--radius-small);
		color: var(--muted);
		font-style: italic;
	}
</style>
