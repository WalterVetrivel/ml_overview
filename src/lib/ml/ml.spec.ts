import { describe, expect, it } from 'vitest';
import reference from './reference.json' with { type: 'json' };
import { cleanChips, sensorNodes, railLog } from '#lib/data/datasets.ts';
import {
	assign,
	createRng,
	fitForest,
	fitIsolationForest,
	fitLinear,
	fitLogistic,
	fitPoly,
	fitScaler,
	fitTree,
	kMeans,
	metrics,
	predictForest,
	predictKnn,
	predictLinear,
	predictPoly,
	predictProba,
	predictTree,
	shuffle,
	standardise,
	trainTestSplit,
	transform,
	treeDepth,
	zScoreFlags
} from './index.ts';

// The same rows and split as scripts/sklearn_reference.py.
const rows = cleanChips();
const X = rows.map((r) => [r.supply_voltage_v, r.clock_mhz, r.temperature_c, r.activity_pct]);
const power = rows.map((r) => r.power_mw);
const fail = rows.map((r) => (r.result === 'Fail' ? 1 : 0));
const pick = <T>(list: T[], idx: number[]) => idx.map((i) => list[i]);
const Xtr = pick(X, reference.train);
const Xte = pick(X, reference.test);
const scaler = fitScaler(Xtr);
const Str = transform(Xtr, scaler);
const Ste = transform(Xte, scaler);

/** Relative closeness: within 1 % (or a tiny absolute amount near zero). */
function close(actual: number, expected: number, rel = 0.01) {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.max(rel * Math.abs(expected), 1e-6));
}

describe('data and split', () => {
	it('uses the same cleaned rows as the reference', () => {
		expect(rows).toHaveLength(reference.rows);
	});

	it('the seeded split is repeatable and keeps every row once', () => {
		const items = Array.from({ length: 50 }, (_, i) => i);
		const a = trainTestSplit(items, 0.2, 7);
		expect(trainTestSplit(items, 0.2, 7)).toEqual(a);
		expect(a.test).toHaveLength(10);
		expect([...a.train, ...a.test].sort((x, y) => x - y)).toEqual(items);
		expect(trainTestSplit(items, 0.2, 8).test).not.toEqual(a.test);
	});

	it('the random generator and shuffle are seeded', () => {
		expect(createRng(1)()).toBe(createRng(1)());
		expect(shuffle([1, 2, 3, 4, 5], createRng(3))).toEqual(shuffle([1, 2, 3, 4, 5], createRng(3)));
	});

	it('scaling matches StandardScaler', () => {
		scaler.mean.forEach((m, j) => close(m, reference.scaler.mean[j]));
		scaler.sd.forEach((s, j) => close(s, reference.scaler.sd[j]));
		const { X: z } = standardise([[1], [3]]);
		expect(z).toEqual([[-1], [1]]);
	});
});

describe('regression', () => {
	const model = fitLinear(Xtr, pick(power, reference.train));
	const pred = predictLinear(model, Xte);
	const yte = pick(power, reference.test);

	it('linear regression matches the weights and scores', () => {
		model.weights.forEach((w, j) => close(w, reference.linear.weights[j]));
		close(model.bias, reference.linear.bias);
		close(metrics.mae(yte, pred), reference.linear.mae);
		close(metrics.mse(yte, pred), reference.linear.mse);
		close(metrics.rmse(yte, pred), Math.sqrt(reference.linear.mse));
		close(metrics.r2(yte, pred), reference.linear.r2);
	});

	it('polynomial fit matches numpy.polyfit', () => {
		const poly = fitPoly(
			Xtr.map((r) => r[3]),
			pick(power, reference.train),
			reference.poly.degree
		);
		predictPoly(
			poly,
			Xte.map((r) => r[3])
		).forEach((p, i) => close(p, reference.poly.predictions[i]));
	});

	it('a regression tree is about as good as scikit-learn', () => {
		const tree = fitTree(Xtr, pick(power, reference.train), { task: 'regression', maxDepth: 4 });
		expect(treeDepth(tree)).toBeLessThanOrEqual(4);
		close(metrics.mae(yte, predictTree(tree, Xte)), reference.treeRegressor.mae, 0.05);
	});

	it('a regression forest beats a single deep tree', () => {
		const forest = fitForest(Xtr, pick(power, reference.train), {
			task: 'regression',
			trees: 30,
			seed: 1
		});
		const deep = fitTree(Xtr, pick(power, reference.train), { task: 'regression' });
		expect(metrics.mae(yte, predictForest(forest, Xte))).toBeLessThan(
			metrics.mae(yte, predictTree(deep, Xte))
		);
	});
});

describe('classification', () => {
	const ytr = pick(fail, reference.train);
	const yte = pick(fail, reference.test);

	it('logistic regression matches weights, probabilities and metrics', () => {
		const model = fitLogistic(Str, ytr);
		model.weights.forEach((w, j) => close(w, reference.logistic.weights[j]));
		close(model.bias, reference.logistic.bias);
		// scikit-learn stops lbfgs at a tolerance of 1e-4; Newton steps converge further.
		const proba = predictProba(model, Ste);
		proba.forEach((p, i) => expect(Math.abs(p - reference.logistic.proba[i])).toBeLessThan(1e-3));
		const c = metrics.confusion(yte, proba, 0.5);
		close(metrics.accuracy(c), reference.logistic.accuracy);
		close(metrics.precision(c), reference.logistic.precision);
		close(metrics.recall(c), reference.logistic.recall);
		close(metrics.f1(c), reference.logistic.f1);
	});

	it('a classification tree matches scikit-learn accuracy', () => {
		const tree = fitTree(Xtr, ytr, { task: 'classification', maxDepth: 3 });
		expect(treeDepth(tree)).toBe(reference.treeClassifier.depth);
		const c = metrics.confusion(yte, predictTree(tree, Xte));
		close(metrics.accuracy(c), reference.treeClassifier.accuracy, 0.03);
	});

	it('K-nearest neighbours gives the same predictions', () => {
		expect(predictKnn(Str, ytr, Ste, { k: 5 })).toEqual(reference.knn.predictions);
	});

	it('the metrics follow their definitions', () => {
		const c = { tp: 15, fn: 5, fp: 8, tn: 72 };
		expect(metrics.accuracy(c)).toBeCloseTo(0.87);
		expect(metrics.precision(c)).toBeCloseTo(15 / 23);
		expect(metrics.recall(c)).toBeCloseTo(0.75);
		expect(metrics.f1(c)).toBeCloseTo((2 * (15 / 23) * 0.75) / (15 / 23 + 0.75));
		expect(metrics.precision({ tp: 0, fp: 0, fn: 1, tn: 1 })).toBe(0);
	});
});

describe('unsupervised', () => {
	const J = sensorNodes.map((j) => [j.wakeups_per_hour, j.avg_current_ma]);
	const { X: Js } = standardise(J);

	it('K-means gives exactly the same groups from the same start', () => {
		const result = kMeans(Js, { k: 3, centres: reference.kmeans.start.map((i) => Js[i]) });
		expect(result.labels).toEqual(reference.kmeans.labels);
		result.centres.forEach((c, j) => c.forEach((v, f) => close(v, reference.kmeans.centres[j][f])));
		close(result.inertia, reference.kmeans.inertia);
		// The final step's labels are the nearest centres.
		expect(assign(Js, result.centres)).toEqual(result.labels);
	});

	it('K-means with k-means++ starts is repeatable', () => {
		expect(kMeans(Js, { k: 3, seed: 5 }).labels).toEqual(kMeans(Js, { k: 3, seed: 5 }).labels);
	});

	it('z-scores flag values far from the mean', () => {
		expect(zScoreFlags([10, 10, 10, 10, 10, 10, 10, 10, 10, 50], 2)).toEqual([
			...Array<boolean>(9).fill(false),
			true
		]);
		expect(zScoreFlags([5, 5, 5], 1)).toEqual([false, false, false]);
	});

	it('Isolation Forest scores faults in the supply voltage log higher than normal readings', () => {
		const volts = railLog.map((r) => [r.rail_voltage_v]);
		const scores = fitIsolationForest(volts, { seed: 1 }).scores(volts);
		const avg = (keep: (f: string) => boolean) => {
			const s = scores.filter((_, i) => keep(railLog[i].fault));
			return s.reduce((a, b) => a + b, 0) / s.length;
		};
		expect(avg((f) => f === 'regulator_drift')).toBeGreaterThan(avg((f) => f === 'none') + 0.05);
		expect(scores.every((s) => s > 0 && s < 1)).toBe(true);
	});
});
