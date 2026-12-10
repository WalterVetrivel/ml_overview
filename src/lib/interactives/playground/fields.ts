/** The three datasets in the playground's data panel. */
export type DatasetId = 'chips' | 'nodes' | 'rail';

/** Names, units and slider ranges for the playground's columns. */
export type Field = {
	label: string;
	/** Short name for chart axes and table headers. */
	short: string;
	unit: string;
	min: number;
	max: number;
	step: number;
	decimals: number;
};

export const FIELDS: Record<string, Field> = {
	supply_voltage_v: {
		label: 'Supply voltage',
		short: 'Voltage (V)',
		unit: 'V',
		min: 0.8,
		max: 1.2,
		step: 0.01,
		decimals: 2
	},
	clock_mhz: {
		label: 'Clock frequency',
		short: 'Clock (MHz)',
		unit: 'MHz',
		min: 200,
		max: 900,
		step: 10,
		decimals: 0
	},
	temperature_c: {
		label: 'Temperature',
		short: 'Temperature (°C)',
		unit: '°C',
		min: 25,
		max: 105,
		step: 1,
		decimals: 0
	},
	activity_pct: {
		label: 'Switching activity',
		short: 'Activity (%)',
		unit: '%',
		min: 10,
		max: 60,
		step: 1,
		decimals: 0
	},
	power_mw: {
		label: 'Power',
		short: 'Power (mW)',
		unit: 'mW',
		min: 0,
		max: 1600,
		step: 1,
		decimals: 0
	},
	delay_ns: {
		label: 'Path delay',
		short: 'Delay (ns)',
		unit: 'ns',
		min: 1,
		max: 1.9,
		step: 0.01,
		decimals: 2
	}
};

/** The sensor nodes have their own columns. */
export const NODE_FIELDS: Record<string, Field> = {
	...FIELDS,
	wakeups_per_hour: {
		label: 'Wake-ups per hour',
		short: 'Wake-ups (per h)',
		unit: 'per h',
		min: 0,
		max: 70,
		step: 1,
		decimals: 0
	},
	data_kb_per_hour: {
		label: 'Data sent per hour',
		short: 'Data (kB/h)',
		unit: 'kB/h',
		min: 0,
		max: 160,
		step: 1,
		decimals: 0
	},
	avg_current_ma: {
		label: 'Average current',
		short: 'Current (mA)',
		unit: 'mA',
		min: 0,
		max: 45,
		step: 0.1,
		decimals: 1
	}
};

export const field = (key: string): Field => FIELDS[key];

/** A value with its unit, such as "0.20 mm" or "45 %". */
export function withUnit(key: string, value: number): string {
	const f = FIELDS[key];
	return `${value.toFixed(f.decimals)} ${f.unit}`;
}

/** The middle of a field's range, rounded to its step: a starting value for "what if" sliders. */
export function middle(key: string): number {
	const f = FIELDS[key];
	const mid = (f.min + f.max) / 2;
	return Number((Math.round(mid / f.step) * f.step).toFixed(f.decimals));
}

export const SEED = 42;

/** Checks a seed typed by the visitor. Returns the number, or an error message. */
export function readSeed(text: string): number | string {
	const t = text.trim();
	if (!/^\d{1,6}$/.test(t)) return 'Enter a whole number from 0 to 999999.';
	return Number(t);
}
