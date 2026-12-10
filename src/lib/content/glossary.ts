/**
 * Short definitions for key terms. The first use of a term on a page shows its definition in a
 * tooltip. The Resources page lists every term. Keep each definition to one sentence.
 */
export type GlossaryEntry = { term: string; definition: string };

export const glossary = {
	'artificial-intelligence': {
		term: 'artificial intelligence',
		definition: 'Machines doing tasks that need human intelligence, such as planning a route.'
	},
	'machine-learning': {
		term: 'machine learning',
		definition:
			'A type of AI that learns patterns from data instead of following hand-written rules.'
	},
	'deep-learning': {
		term: 'deep learning',
		definition:
			'Machine learning with neural networks that have many layers, used for images and speech.'
	},
	algorithm: {
		term: 'algorithm',
		definition:
			'A set of steps that a computer follows. In ML, the algorithm learns a model from data.'
	},
	model: {
		term: 'model',
		definition:
			'What an algorithm learns from data. You give it new inputs and it makes a prediction.'
	},
	feature: {
		term: 'feature',
		definition: 'One input column that the model learns from, such as clock frequency.'
	},
	label: {
		term: 'label',
		definition: 'The answer we want the model to predict, such as the power a chip uses.'
	},
	training: {
		term: 'training',
		definition: 'The step where the algorithm looks at examples and builds the model.'
	},
	prediction: {
		term: 'prediction',
		definition: 'The answer a trained model gives for new data it has not seen before.'
	},
	'supervised-learning': {
		term: 'supervised learning',
		definition: 'Learning from examples that come with the answer, called the label.'
	},
	'unsupervised-learning': {
		term: 'unsupervised learning',
		definition: 'Finding structure in data that has no answers attached.'
	},
	'reinforcement-learning': {
		term: 'reinforcement learning',
		definition: 'Learning by trial and error, with a reward for good actions.'
	},
	regression: {
		term: 'regression',
		definition: 'Predicting a number, such as a price in ₹ lakh or a power in mW.'
	},
	classification: {
		term: 'classification',
		definition: 'Predicting a category, such as spam or not spam, or pass or fail.'
	},
	clustering: {
		term: 'clustering',
		definition: 'Putting similar items into groups when there are no labels.'
	},
	'anomaly-detection': {
		term: 'anomaly detection',
		definition:
			'Finding readings that are very different from normal, such as a sudden temperature drop.'
	},
	outlier: {
		term: 'outlier',
		definition: 'A value far from the others. It may be a real rare case or a mistake.'
	},
	'data-leakage': {
		term: 'data leakage',
		definition:
			'When a feature gives away the answer, so the model looks good in testing but fails in real use.'
	},
	bias: {
		term: 'bias',
		definition:
			'When the data does not fairly represent the real world, so the model learns a skewed picture.'
	},
	'training-set': {
		term: 'training set',
		definition: 'The examples the model learns from.'
	},
	'test-set': {
		term: 'test set',
		definition: 'Examples kept aside and used only at the end, to give an honest score.'
	},
	'validation-set': {
		term: 'validation set',
		definition: 'A third set used to compare settings, so the test set stays unseen.'
	},
	'cross-validation': {
		term: 'cross-validation',
		definition:
			'Splitting the data into several parts and testing on each part in turn, then averaging the scores.'
	},
	underfitting: {
		term: 'underfitting',
		definition: 'When a model is too simple to catch the pattern, so it does badly on all data.'
	},
	overfitting: {
		term: 'overfitting',
		definition:
			'When a model learns the noise in its training data, so it does well there but badly on new data.'
	},
	'confusion-matrix': {
		term: 'confusion matrix',
		definition:
			'A table that counts right and wrong answers of a classifier, split by the real class.'
	},
	precision: {
		term: 'precision',
		definition: 'Of the cases the model called positive, the share that really were.'
	},
	recall: {
		term: 'recall',
		definition: 'Of the real positive cases, the share the model found.'
	},
	mae: {
		term: 'MAE',
		definition: 'Mean absolute error: the average size of a miss, in the unit of the label.'
	},
	'decision-boundary': {
		term: 'decision boundary',
		definition: 'The line where a classifier switches from one class to the other.'
	},
	threshold: {
		term: 'threshold',
		definition:
			'The chance above which a classifier says yes, such as "fail" when the chance is 50 % or more.'
	},
	'imbalanced-data': {
		term: 'imbalanced data',
		definition:
			'Data where one class is much rarer than the other, such as 3 failures in 100 chips.'
	},
	hyperparameter: {
		term: 'hyperparameter',
		definition: 'A setting you choose before training, such as the maximum depth of a tree.'
	},
	regularisation: {
		term: 'regularisation',
		definition: 'A penalty on complex models during training, so they keep to simpler patterns.'
	},
	'explainable-ai': {
		term: 'explainable AI',
		definition: 'Methods that show which inputs a model relied on, in terms a person can check.'
	},
	'permutation-importance': {
		term: 'permutation importance',
		definition:
			'How much worse a model gets when one feature is shuffled; a big drop means it relies on that feature.'
	}
} as const satisfies Record<string, GlossaryEntry>;

export type GlossaryId = keyof typeof glossary;
