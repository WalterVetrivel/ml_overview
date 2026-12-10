import { describe, expect, it } from 'vitest';
import { cleanChips, railLog, sensorNodes } from '#lib/data/datasets.ts';
import {
	handle,
	parseRequest,
	parseResponse,
	type ClassificationResult,
	type RegressionResult,
	type Session
} from './playground.ts';

const data = { chips: cleanChips(), nodes: sensorNodes, rail: railLog };
const regression = {
	id: 1,
	kind: 'regression',
	target: 'power_mw',
	features: ['activity_pct', 'supply_voltage_v'],
	model: 'linear',
	testShare: 0.2,
	seed: 42
};

describe('parseRequest', () => {
	it('accepts good settings', () => {
		expect(parseRequest(regression)).toEqual(regression);
	});

	it('rejects bad or unexpected values', () => {
		const bad = [
			null,
			'regression',
			{ ...regression, id: -1 },
			{ ...regression, target: 'result' },
			{ ...regression, features: [] },
			{ ...regression, features: ['activity_pct', 'activity_pct'] },
			{ ...regression, features: ['__proto__'] },
			{ ...regression, model: 'forest' },
			{ ...regression, testShare: 0.9 },
			{ ...regression, seed: 1.5 },
			{
				id: 1,
				kind: 'clustering',
				dataset: 'nodes',
				features: ['clock_mhz', 'activity_pct'],
				k: 3,
				seed: 1
			},
			{
				id: 1,
				kind: 'clustering',
				dataset: 'nodes',
				features: ['activity_pct', 'temperature_c'],
				k: 9,
				seed: 1
			},
			{ id: 1, kind: 'anomaly', model: 'zscore', contamination: 0.5, seed: 1 },
			{ id: 1, kind: 'predict', of: 'regression', row: [Number.NaN] },
			{ id: 1, kind: 'eval', code: 'alert(1)' }
		];
		for (const b of bad) expect(parseRequest(b)).toBeNull();
	});

	it('keeps only known fields', () => {
		const parsed = parseRequest({ ...regression, extra: '<img src=x>' });
		expect(parsed).not.toHaveProperty('extra');
	});
});

describe('parseResponse', () => {
	it('shortens long error text and rejects unknown result kinds', () => {
		expect(parseResponse({ id: 2, ok: false, error: 'x'.repeat(500) })).toEqual({
			id: 2,
			ok: false,
			error: 'x'.repeat(200)
		});
		expect(parseResponse({ id: 2, ok: true, result: { kind: 'other' } })).toBeNull();
	});
});

describe('handle', () => {
	it('trains a regression model and answers what-if questions', () => {
		const session: Session = {};
		const res = handle(parseRequest(regression)!, data, session);
		expect(res.ok).toBe(true);
		const r = (res as { result: RegressionResult }).result;
		expect(r.actual).toHaveLength(57);
		expect(r.trainSize).toBe(230);
		expect(r.r2).toBeGreaterThan(0.3);
		expect(r.mae).toBeLessThan(r.baselineMae);
		const what = handle(
			{ id: 3, kind: 'predict', of: 'regression', row: [80, 0.2] },
			data,
			session
		);
		expect(what.ok && what.result.kind === 'predict' && what.result.value).toBeGreaterThan(0);
		const wrong = handle({ id: 4, kind: 'predict', of: 'regression', row: [80] }, data, session);
		expect(wrong.ok).toBe(false);
	});

	it('gives the same result for the same seed', () => {
		const a = handle({ ...regression, model: 'tree' } as never, data, {});
		const b = handle({ ...regression, model: 'tree' } as never, data, {});
		expect(a).toEqual(b);
	});

	it('trains each classifier and draws regions for two features', () => {
		for (const model of ['logistic', 'tree', 'knn'] as const) {
			const res = handle(
				{
					id: 5,
					kind: 'classification',
					features: ['temperature_c', 'clock_mhz'],
					model,
					testShare: 0.2,
					seed: 42
				},
				data,
				{}
			);
			const r = (res as { result: ClassificationResult }).result;
			expect(r.proba.every((p) => p >= 0 && p <= 1)).toBe(true);
			expect(r.grid?.proba).toHaveLength(1600);
			expect(r.points).toHaveLength(230);
		}
	});

	it('clusters sensor nodes and flags supply voltage readings', () => {
		const c = handle(
			{
				id: 6,
				kind: 'clustering',
				dataset: 'nodes',
				features: [...['supply_voltage_v', 'temperature_c']],
				k: 3,
				seed: 42
			},
			data,
			{}
		);
		expect(c.ok && c.result.kind === 'clustering' && c.result.sizes.reduce((s, v) => s + v)).toBe(
			180
		);
		for (const model of ['zscore', 'isolation'] as const) {
			const a = handle({ id: 7, kind: 'anomaly', model, contamination: 0.02, seed: 42 }, data, {});
			expect(a.ok && a.result.kind === 'anomaly' && a.result.flagged.length).toBe(43);
		}
	});

	it('returns an error, not an exception, before any model is trained', () => {
		const res = handle({ id: 8, kind: 'predict', of: 'classification', row: [1] }, data, {});
		expect(res).toEqual({ id: 8, ok: false, error: 'Train a model first.' });
	});
});
