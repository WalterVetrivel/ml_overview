/**
 * The playground's models: the settings each tab sends, checks on them, and the code that trains
 * and scores each model. The worker (worker.ts) runs this off the main thread; the unit tests run
 * it directly. Only settings and results cross between the page and the worker, never the data.
 */
import type { CleanChip, RailReading, SensorNode } from '#lib/data/datasets.ts';
import { fitIsolationForest } from './anomaly.ts';
import { kMeans } from './kmeans.ts';
import { predictKnn } from './knn.ts';
import { fitLinear, predictLinear } from './linear.ts';
import { fitLogistic, predictProba } from './logistic.ts';
import * as metrics from './metrics.ts';
import { fitScaler, trainTestSplit, transform, type Scaler } from './preprocess.ts';
import { fitTree, predictTree, predictTreeProba, type TreeNode } from './tree.ts';
import type { Matrix, Vector } from './types.ts';

export const CHIP_FEATURES = [
	'supply_voltage_v',
	'clock_mhz',
	'temperature_c',
	'activity_pct'
] as const;
export const NODE_FEATURES = ['wakeups_per_hour', 'data_kb_per_hour', 'avg_current_ma'] as const;
export const TARGETS = ['power_mw', 'delay_ns'] as const;

export type ChipFeature = (typeof CHIP_FEATURES)[number];
export type NodeFeature = (typeof NODE_FEATURES)[number];
export type Target = (typeof TARGETS)[number];
export type RegressionModel = 'linear' | 'tree' | 'knn';
export type ClassificationModel = 'logistic' | 'tree' | 'knn';
export type AnomalyModel = 'isolation' | 'zscore';
export type ClusterDataset = 'nodes' | 'chips';

export type RegressionRequest = {
	id: number;
	kind: 'regression';
	target: Target;
	features: ChipFeature[];
	model: RegressionModel;
	testShare: number;
	seed: number;
};
export type ClassificationRequest = {
	id: number;
	kind: 'classification';
	features: ChipFeature[];
	model: ClassificationModel;
	testShare: number;
	seed: number;
};
export type ClusteringRequest = {
	id: number;
	kind: 'clustering';
	dataset: ClusterDataset;
	features: string[];
	k: number;
	seed: number;
};
export type AnomalyRequest = {
	id: number;
	kind: 'anomaly';
	model: AnomalyModel;
	/** Share of readings to flag, from 0.005 to 0.05. */
	contamination: number;
	seed: number;
};
/** A "what if" question for the last regression or classification model. */
export type PredictRequest = {
	id: number;
	kind: 'predict';
	of: 'regression' | 'classification';
	row: number[];
};
export type Request =
	RegressionRequest | ClassificationRequest | ClusteringRequest | AnomalyRequest | PredictRequest;

export type RegressionResult = {
	kind: 'regression';
	trainSize: number;
	actual: Vector;
	predicted: Vector;
	ids: string[];
	mae: number;
	rmse: number;
	r2: number;
	/** The test MAE of always guessing the training average, to compare with. */
	baselineMae: number;
};
export type ClassificationResult = {
	kind: 'classification';
	trainSize: number;
	/** 1 for Fail, 0 for Pass, for each test chip. */
	truth: Vector;
	/** The model's chance of failing for each test chip. */
	proba: Vector;
	/** With exactly two features: chance of failing over a grid, row by row from the bottom. */
	grid: { x: [number, number]; y: [number, number]; size: number; proba: Vector } | null;
	/** The two chosen features of each training chip, for the decision region chart. */
	points: { x: number; y: number; fail: boolean; id: string }[];
};
export type ClusteringResult = {
	kind: 'clustering';
	labels: number[];
	/** The average of each feature in each cluster, in the data's own units. */
	averages: Matrix;
	sizes: number[];
	iterations: number;
};
export type AnomalyResult = {
	kind: 'anomaly';
	/** Indexes of the flagged readings, in time order. */
	flagged: number[];
	matched: number;
	faults: number;
};
export type PredictResult = { kind: 'predict'; of: 'regression' | 'classification'; value: number };
export type Result =
	RegressionResult | ClassificationResult | ClusteringResult | AnomalyResult | PredictResult;

export type Response =
	{ id: number; ok: true; result: Result } | { id: number; ok: false; error: string };

export type PlaygroundData = { chips: CleanChip[]; nodes: SensorNode[]; rail: RailReading[] };

/* ---------- checks: anything from postMessage is treated as untrusted ---------- */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown, min: number, max: number): v is number =>
	Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const isNum = (v: unknown, min: number, max: number): v is number =>
	typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const oneOf = <T extends string>(v: unknown, options: readonly T[]): v is T =>
	typeof v === 'string' && (options as readonly string[]).includes(v);
const isList = <T extends string>(v: unknown, options: readonly T[], min: number): v is T[] =>
	Array.isArray(v) &&
	v.length >= min &&
	v.length <= options.length &&
	new Set(v).size === v.length &&
	v.every((f) => oneOf(f, options));

export const MAX_SEED = 999_999;

/** Returns the request if every field is present and in range, otherwise null. */
export function parseRequest(data: unknown): Request | null {
	if (!isObj(data) || !isInt(data.id, 0, Number.MAX_SAFE_INTEGER)) return null;
	const { id } = data;
	const seed = data.seed;
	switch (data.kind) {
		case 'regression':
			if (
				oneOf(data.target, TARGETS) &&
				isList(data.features, CHIP_FEATURES, 1) &&
				oneOf(data.model, ['linear', 'tree', 'knn'] as const) &&
				isNum(data.testShare, 0.1, 0.4) &&
				isInt(seed, 0, MAX_SEED)
			)
				return {
					id,
					kind: 'regression',
					target: data.target,
					features: data.features,
					model: data.model,
					testShare: data.testShare,
					seed
				};
			return null;
		case 'classification':
			if (
				isList(data.features, CHIP_FEATURES, 1) &&
				oneOf(data.model, ['logistic', 'tree', 'knn'] as const) &&
				isNum(data.testShare, 0.1, 0.4) &&
				isInt(seed, 0, MAX_SEED)
			)
				return {
					id,
					kind: 'classification',
					features: data.features,
					model: data.model,
					testShare: data.testShare,
					seed
				};
			return null;
		case 'clustering': {
			if (!oneOf(data.dataset, ['nodes', 'chips'] as const)) return null;
			const options = data.dataset === 'nodes' ? NODE_FEATURES : CHIP_FEATURES;
			if (
				isList(data.features, options, 2) &&
				data.features.length <= 3 &&
				isInt(data.k, 2, 4) &&
				isInt(seed, 0, MAX_SEED)
			)
				return {
					id,
					kind: 'clustering',
					dataset: data.dataset,
					features: data.features,
					k: data.k,
					seed
				};
			return null;
		}
		case 'anomaly':
			if (
				oneOf(data.model, ['isolation', 'zscore'] as const) &&
				isNum(data.contamination, 0.005, 0.05) &&
				isInt(seed, 0, MAX_SEED)
			)
				return {
					id,
					kind: 'anomaly',
					model: data.model,
					contamination: data.contamination,
					seed
				};
			return null;
		case 'predict':
			if (
				oneOf(data.of, ['regression', 'classification'] as const) &&
				Array.isArray(data.row) &&
				data.row.length >= 1 &&
				data.row.length <= CHIP_FEATURES.length &&
				data.row.every((v) => isNum(v, -1e6, 1e6))
			)
				return { id, kind: 'predict', of: data.of, row: data.row };
			return null;
		default:
			return null;
	}
}

/** Returns the response if its shape is right, otherwise null. Used on the page side. */
export function parseResponse(data: unknown): Response | null {
	if (!isObj(data) || !isInt(data.id, 0, Number.MAX_SAFE_INTEGER)) return null;
	if (data.ok === false && typeof data.error === 'string')
		return { id: data.id, ok: false, error: data.error.slice(0, 200) };
	if (data.ok !== true || !isObj(data.result)) return null;
	const kinds = ['regression', 'classification', 'clustering', 'anomaly', 'predict'];
	if (!oneOf(data.result.kind, kinds)) return null;
	return { id: data.id, ok: true, result: data.result as Result };
}

/* ---------- training ---------- */

type Fitted =
	| { kind: 'linear'; model: ReturnType<typeof fitLinear> }
	| { kind: 'logistic'; model: ReturnType<typeof fitLogistic>; scaler: Scaler }
	| { kind: 'tree'; model: TreeNode }
	| { kind: 'knn'; X: Matrix; y: Vector; scaler: Scaler };

/** The last trained regression and classification models, kept for "what if" questions. */
export type Session = {
	regression?: { fitted: Fitted; dims: number };
	classification?: { fitted: Fitted; dims: number };
};

const K = 5;
const TREE = { maxDepth: 5, minLeaf: 4 };

function predictWith(fitted: Fitted, X: Matrix, task: 'regression' | 'classification'): Vector {
	switch (fitted.kind) {
		case 'linear':
			return predictLinear(fitted.model, X);
		case 'logistic':
			return predictProba(fitted.model, transform(X, fitted.scaler));
		case 'tree':
			return task === 'regression'
				? predictTree(fitted.model, X)
				: predictTreeProba(fitted.model, X).map((p) => p[1] ?? 0);
		case 'knn':
			// For classification, the mean of 0/1 labels is the share of failed neighbours.
			return predictKnn(fitted.X, fitted.y, transform(X, fitted.scaler), {
				k: K,
				task: 'regression'
			});
	}
}

function fit(
	model: RegressionModel | ClassificationModel,
	X: Matrix,
	y: Vector,
	task: 'regression' | 'classification',
	seed: number
): Fitted {
	switch (model) {
		case 'linear':
			return { kind: 'linear', model: fitLinear(X, y) };
		case 'logistic': {
			const scaler = fitScaler(X);
			return { kind: 'logistic', model: fitLogistic(transform(X, scaler), y), scaler };
		}
		case 'tree':
			return { kind: 'tree', model: fitTree(X, y, { task, ...TREE, seed }) };
		case 'knn': {
			const scaler = fitScaler(X);
			return { kind: 'knn', X: transform(X, scaler), y, scaler };
		}
	}
}

const pick = <R>(row: R, features: readonly (keyof R)[]) => features.map((f) => Number(row[f]));

export function runRegression(
	req: RegressionRequest,
	data: PlaygroundData,
	session: Session
): RegressionResult {
	const { train, test } = trainTestSplit(data.chips, req.testShare, req.seed);
	const X = train.map((r) => pick(r, req.features));
	const y = train.map((r) => r[req.target]);
	const fitted = fit(req.model, X, y, 'regression', req.seed);
	session.regression = { fitted, dims: req.features.length };
	const actual = test.map((r) => r[req.target]);
	const predicted = predictWith(
		fitted,
		test.map((r) => pick(r, req.features)),
		'regression'
	);
	const average = y.reduce((s, v) => s + v, 0) / y.length;
	return {
		kind: 'regression',
		trainSize: train.length,
		actual,
		predicted,
		ids: test.map((r) => r.chip_id),
		mae: metrics.mae(actual, predicted),
		rmse: metrics.rmse(actual, predicted),
		r2: metrics.r2(actual, predicted),
		baselineMae: metrics.mae(
			actual,
			actual.map(() => average)
		)
	};
}

export const GRID_SIZE = 40;

export function runClassification(
	req: ClassificationRequest,
	data: PlaygroundData,
	session: Session
): ClassificationResult {
	const { train, test } = trainTestSplit(data.chips, req.testShare, req.seed);
	const label = (r: CleanChip) => (r.result === 'Fail' ? 1 : 0);
	const X = train.map((r) => pick(r, req.features));
	const fitted = fit(req.model, X, train.map(label), 'classification', req.seed);
	session.classification = { fitted, dims: req.features.length };
	const proba = predictWith(
		fitted,
		test.map((r) => pick(r, req.features)),
		'classification'
	);

	let grid: ClassificationResult['grid'] = null;
	let points: ClassificationResult['points'] = [];
	if (req.features.length === 2) {
		const [fx, fy] = req.features;
		const range = (f: ChipFeature): [number, number] => {
			const values = data.chips.map((r) => r[f]);
			return [Math.min(...values), Math.max(...values)];
		};
		const x = range(fx);
		const y = range(fy);
		const cells: Matrix = [];
		for (let j = 0; j < GRID_SIZE; j++)
			for (let i = 0; i < GRID_SIZE; i++)
				cells.push([
					x[0] + ((i + 0.5) / GRID_SIZE) * (x[1] - x[0]),
					y[0] + ((j + 0.5) / GRID_SIZE) * (y[1] - y[0])
				]);
		grid = { x, y, size: GRID_SIZE, proba: predictWith(fitted, cells, 'classification') };
		points = train.map((r) => ({ x: r[fx], y: r[fy], fail: label(r) === 1, id: r.chip_id }));
	}
	return {
		kind: 'classification',
		trainSize: train.length,
		truth: test.map(label),
		proba,
		grid,
		points
	};
}

export function runClustering(req: ClusteringRequest, data: PlaygroundData): ClusteringResult {
	const rows: Record<string, unknown>[] = req.dataset === 'nodes' ? data.nodes : data.chips;
	const raw = rows.map((r) => req.features.map((f) => Number(r[f])));
	// Scale first, so a feature with big numbers (wake-ups per hour) does not drown out a small one (current in mA).
	const scaled = transform(raw, fitScaler(raw));
	const { labels, iterations } = kMeans(scaled, { k: req.k, seed: req.seed });
	const sizes = new Array<number>(req.k).fill(0);
	const sums = Array.from({ length: req.k }, () => new Array<number>(req.features.length).fill(0));
	labels.forEach((c, i) => {
		sizes[c]++;
		raw[i].forEach((v, j) => (sums[c][j] += v));
	});
	return {
		kind: 'clustering',
		labels,
		averages: sums.map((row, c) => row.map((v) => (sizes[c] ? v / sizes[c] : 0))),
		sizes,
		iterations
	};
}

/** Indexes of the `share` highest scores, in time order. */
function top(scores: Vector, share: number): number[] {
	const n = Math.max(1, Math.round(scores.length * share));
	return scores
		.map((s, i) => ({ s, i }))
		.sort((a, b) => b.s - a.s || a.i - b.i)
		.slice(0, n)
		.map((e) => e.i)
		.sort((a, b) => a - b);
}

export function runAnomaly(req: AnomalyRequest, data: PlaygroundData): AnomalyResult {
	const temps = data.rail.map((r) => r.rail_voltage_v);
	let scores: Vector;
	if (req.model === 'zscore') {
		const m = temps.reduce((s, v) => s + v, 0) / temps.length;
		const sd = Math.sqrt(temps.reduce((s, v) => s + (v - m) ** 2, 0) / temps.length) || 1;
		scores = temps.map((t) => Math.abs(t - m) / sd);
	} else {
		// Two features: the temperature, and how far it moved since the reading before.
		const X = temps.map((t, i) => [t, i === 0 ? 0 : t - temps[i - 1]]);
		scores = fitIsolationForest(X, { trees: 100, sampleSize: 256, seed: req.seed }).scores(X);
	}
	const flagged = top(scores, req.contamination);
	const isFault = (i: number) => data.rail[i].fault !== 'none';
	return {
		kind: 'anomaly',
		flagged,
		matched: flagged.filter(isFault).length,
		faults: data.rail.filter((r) => r.fault !== 'none').length
	};
}

export function runPredict(req: PredictRequest, session: Session): PredictResult {
	const last = session[req.of];
	if (!last) throw new Error('Train a model first.');
	if (req.row.length !== last.dims) throw new Error('The question does not match the model.');
	return { kind: 'predict', of: req.of, value: predictWith(last.fitted, [req.row], req.of)[0] };
}

/** Runs one checked request. Errors come back as a message, never as a thrown exception. */
export function handle(req: Request, data: PlaygroundData, session: Session): Response {
	try {
		switch (req.kind) {
			case 'regression':
				return { id: req.id, ok: true, result: runRegression(req, data, session) };
			case 'classification':
				return { id: req.id, ok: true, result: runClassification(req, data, session) };
			case 'clustering':
				return { id: req.id, ok: true, result: runClustering(req, data) };
			case 'anomaly':
				return { id: req.id, ok: true, result: runAnomaly(req, data) };
			case 'predict':
				return { id: req.id, ok: true, result: runPredict(req, session) };
		}
	} catch (error) {
		return {
			id: req.id,
			ok: false,
			error: error instanceof Error ? error.message : 'Training failed.'
		};
	}
}
