import { describe, expect, it } from 'vitest';
import { cleanChips, chips, sensorNodes, railLog } from './datasets.ts';

describe('datasets', () => {
	it('match the row counts in data/README.md', () => {
		expect(chips).toHaveLength(308);
		expect(sensorNodes).toHaveLength(180);
		expect(railLog).toHaveLength(2160);
	});

	it('cleanChips drops rows with gaps and repeated rows', () => {
		const clean = cleanChips();
		expect(clean.length).toBeLessThan(chips.length);
		expect(clean.every((r) => Object.values(r).every((v) => v !== null))).toBe(true);
		expect(new Set(clean.map((r) => JSON.stringify(r))).size).toBe(clean.length);
	});
});
