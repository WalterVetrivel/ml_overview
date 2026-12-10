/**
 * Turns the lab CSV files in data/ into typed JSON in src/lib/data/generated/.
 * Runs before dev, check, build and tests, so the site always uses the same data as the labs.
 * Every value is checked against its column type; a bad file stops the build.
 *
 * Run: node scripts/build-data.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

type ColumnType = 'string' | 'number';
type Spec = { file: string; out: string; columns: Record<string, ColumnType> };

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const specs: Spec[] = [
	{
		file: 'chips.csv',
		out: 'chips.json',
		columns: {
			chip_id: 'string',
			tray_slot: 'string',
			supply_voltage_v: 'number',
			clock_mhz: 'number',
			temperature_c: 'number',
			activity_pct: 'number',
			power_mw: 'number',
			delay_ns: 'number',
			result: 'string'
		}
	},
	{
		file: 'sensor_nodes.csv',
		out: 'sensor-nodes.json',
		columns: {
			node_id: 'string',
			wakeups_per_hour: 'number',
			data_kb_per_hour: 'number',
			avg_current_ma: 'number'
		}
	},
	{
		file: 'supply_voltage_log.csv',
		out: 'rail-log.json',
		columns: { time_min: 'number', rail_voltage_v: 'number', fault: 'string' }
	}
];

/** Splits one CSV line. Handles quoted fields with commas and doubled quotes. */
export function splitLine(line: string): string[] {
	const fields: string[] = [];
	let field = '';
	let quoted = false;
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (quoted) {
			if (c === '"' && line[i + 1] === '"') {
				field += '"';
				i++;
			} else if (c === '"') quoted = false;
			else field += c;
		} else if (c === '"') quoted = true;
		else if (c === ',') {
			fields.push(field);
			field = '';
		} else field += c;
	}
	fields.push(field);
	return fields;
}

/**
 * Parses CSV text into rows. Empty cells become null, so the raw chip log keeps its gaps for
 * the cleaning lesson. Throws on a missing column, a wrong field count or a bad number.
 */
export function parseCsv(
	text: string,
	columns: Record<string, ColumnType>,
	name = 'CSV'
): Record<string, string | number | null>[] {
	const lines = text
		.replace(/^\uFEFF/, '')
		.split(/\r?\n/)
		.filter((l) => l.trim() !== '');
	const header = splitLine(lines[0] ?? '').map((h) => h.trim());
	const expected = Object.keys(columns);
	if (header.join() !== expected.join()) {
		throw new Error(`${name}: columns are "${header.join()}", expected "${expected.join()}"`);
	}
	return lines.slice(1).map((line, i) => {
		const fields = splitLine(line);
		if (fields.length !== expected.length) {
			throw new Error(
				`${name} line ${i + 2}: ${fields.length} fields, expected ${expected.length}`
			);
		}
		const row: Record<string, string | number | null> = {};
		expected.forEach((col, j) => {
			const raw = fields[j].trim();
			if (raw === '') row[col] = null;
			else if (columns[col] === 'number') {
				const n = Number(raw);
				if (!Number.isFinite(n))
					throw new Error(`${name} line ${i + 2}: "${raw}" in ${col} is not a number`);
				row[col] = n;
			} else row[col] = raw;
		});
		return row;
	});
}

function main() {
	const outDir = join(root, 'src/lib/data/generated');
	mkdirSync(outDir, { recursive: true });
	for (const spec of specs) {
		const rows = parseCsv(
			readFileSync(join(root, 'data', spec.file), 'utf8'),
			spec.columns,
			spec.file
		);
		writeFileSync(join(outDir, spec.out), JSON.stringify(rows) + '\n');
		console.log(`Data: ${spec.file} → ${spec.out} (${rows.length} rows)`);
	}
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
