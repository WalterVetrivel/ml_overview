import type { AppType } from '#lib/content/applications.ts';

export type AlgorithmId =
	| 'linear-regression'
	| 'logistic-regression'
	| 'decision-tree'
	| 'random-forest'
	| 'svm'
	| 'knn'
	| 'k-means'
	| 'isolation-forest';

export type Algorithm = {
	id: AlgorithmId;
	name: string;
	tasks: AppType[];
	/** One line for the card. */
	what: string;
	example: string;
	/** Describes the illustration for screen readers. */
	picture: string;
	/** How it works, in order, for the modal. */
	steps: string[];
};

export const algorithms: Algorithm[] = [
	{
		id: 'linear-regression',
		name: 'Linear regression',
		tasks: ['regression'],
		what: 'Fits the straight line (or flat surface) that best matches the data.',
		example: 'Predict the power a chip uses from its voltage, clock and workload.',
		picture:
			'Points scattered upwards on a chart, a straight line through the middle of them, and short dashed lines from each point to the line.',
		steps: [
			'Start with any straight line through the points.',
			'Measure the gap from each point to the line. These gaps are the errors (the dashed lines).',
			'Move and tilt the line until the squared errors added together are as small as possible.',
			'To predict, read the value of the line at the new input.'
		]
	},
	{
		id: 'logistic-regression',
		name: 'Logistic regression',
		tasks: ['classification'],
		what: 'An S-shaped curve turns the inputs into a probability from 0 to 1.',
		example: 'Will this chip pass or fail its timing test?',
		picture:
			'Failed chips sit along the bottom of the chart and passed chips along the top. An S-shaped curve rises from 0 to 1 between them, with a dashed line at 0.5.',
		steps: [
			'Each example is either 0 (fail) or 1 (pass).',
			'The model fits an S-shaped curve that rises from 0 to 1 as the input changes.',
			'For a new chip, the height of the curve is the probability that it passes.',
			'Above 0.5 (the dashed line) it predicts pass; below it predicts fail.'
		]
	},
	{
		id: 'decision-tree',
		name: 'Decision tree',
		tasks: ['classification', 'regression'],
		what: 'Asks a chain of yes or no questions about the features.',
		example: 'Is the voltage below 0.9 V? Is the clock above 850 MHz?',
		picture:
			'A tree of questions. The top box asks whether the voltage is below 0.9 V. Yes leads to Fail. No leads to a second question about the clock frequency (above 850 MHz?), which ends in Pass or Fail.',
		steps: [
			'Find the one question about a feature that best separates the examples, such as "Is the voltage below 0.9 V?".',
			'Split the data into the yes group and the no group.',
			'Repeat inside each group until the groups are pure enough or the tree reaches its maximum depth.',
			'To predict, follow the answers from the top down to a leaf and read its answer.'
		]
	},
	{
		id: 'random-forest',
		name: 'Random forest',
		tasks: ['classification', 'regression'],
		what: 'Many trees, each trained on a random sample, vote. More reliable than one tree.',
		example: 'Predict power more accurately than a straight line.',
		picture:
			'Three small decision trees. Two of them say Pass and one says Fail. Arrows lead to a vote box that shows Pass, two votes to one.',
		steps: [
			'Draw many random samples of the training data.',
			'Train one decision tree on each sample, letting each split look at only a few random features.',
			'Every tree makes its own prediction for a new example.',
			'The forest takes the majority vote (classification) or the average (regression). The mistakes of single trees cancel out.'
		]
	},
	{
		id: 'svm',
		name: 'Support vector machine',
		tasks: ['classification', 'regression'],
		what: 'Draws the boundary with the widest gap between the classes.',
		example: 'Recognising handwritten digits.',
		picture:
			'Two groups of points, circles and squares, with a solid boundary line between them and two dashed lines marking the widest gap. The points touching the dashed lines are ringed.',
		steps: [
			'Many lines could separate the two classes.',
			'The SVM picks the line with the widest empty gap (margin) on both sides.',
			'Only the points on the edge of the gap, the support vectors (ringed), decide where the line goes.',
			'With a kernel, the same idea can draw curved boundaries.'
		]
	},
	{
		id: 'knn',
		name: 'K-nearest neighbours',
		tasks: ['classification'],
		what: 'Predicts from the k most similar known examples.',
		example: 'Recommending products like ones you bought.',
		picture:
			'Circles and squares on a chart, with a new point marked by a question mark. A ring around it holds its three nearest neighbours: two circles and one square.',
		steps: [
			'Keep all the training examples. There is no real training step.',
			'For a new point, measure its distance to every known example.',
			'Pick the k closest. Here k is 3.',
			'Predict the most common class among them (two circles beat one square), or their average for a number.'
		]
	},
	{
		id: 'k-means',
		name: 'K-means',
		tasks: ['clustering'],
		what: 'Groups points around k centres, moving the centres until they settle.',
		example: 'Group IoT sensor nodes into environment, motion and camera nodes.',
		picture:
			'Three groups of points in three colours and shapes. Each group has a centre marked with a cross, and an arrow shows each centre moving from its first guess to the middle of its group.',
		steps: [
			'Choose k, the number of groups, and place k centres at random.',
			'Give every point to its nearest centre.',
			'Move each centre to the middle (mean) of its points, as the arrows show.',
			'Repeat the last two steps until the centres stop moving.'
		]
	},
	{
		id: 'isolation-forest',
		name: 'Isolation Forest',
		tasks: ['anomaly'],
		what: 'Unusual points are cut off from the rest in very few random splits.',
		example: 'Flag faults in a supply voltage log.',
		picture:
			'A tight group of normal points and one point far away. Two dashed random cuts are enough to box the far point in on its own, while the group would need many more cuts.',
		steps: [
			'Cut the data with a random line on a random feature, then cut again inside each part.',
			'Keep cutting until every point sits alone.',
			'An unusual point far from the rest is cut off in only a few cuts. A normal point in a crowd needs many.',
			'Repeat with many random trees. Points that are isolated quickly on average are flagged as anomalies.'
		]
	}
];
