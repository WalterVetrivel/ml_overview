/**
 * The lab datasets, made from data/*.csv by scripts/build-data.ts. All values are simulated.
 * Empty cells are null: chips is the raw log that Lab 1 cleans.
 */
import chipsJson from './generated/chips.json' with { type: 'json' };
import sensorNodesJson from './generated/sensor-nodes.json' with { type: 'json' };
import railLogJson from './generated/rail-log.json' with { type: 'json' };

export type ChipRow = {
	chip_id: string;
	tray_slot: string | null;
	supply_voltage_v: number | null;
	clock_mhz: number | null;
	temperature_c: number | null;
	activity_pct: number | null;
	power_mw: number | null;
	delay_ns: number | null;
	result: 'Pass' | 'Fail' | null;
};

export type SensorNode = {
	node_id: string;
	wakeups_per_hour: number;
	data_kb_per_hour: number;
	avg_current_ma: number;
};

export type RailReading = { time_min: number; rail_voltage_v: number; fault: string };

export const chips = chipsJson as ChipRow[];
export const sensorNodes = sensorNodesJson as SensorNode[];
export const railLog = railLogJson as RailReading[];

/** A chip record with every value present. */
export type CleanChip = { [K in keyof ChipRow]: NonNullable<ChipRow[K]> };

function complete(row: ChipRow): row is CleanChip {
	return Object.values(row).every((v) => v !== null);
}

/** Rows with every value present and no repeats: what Lab 1 ends with. */
export function cleanChips(rows: ChipRow[] = chips): CleanChip[] {
	const seen = new Set<string>();
	const out: CleanChip[] = [];
	for (const row of rows) {
		if (!complete(row)) continue;
		const key = JSON.stringify(row);
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(row);
	}
	return out;
}
