/** The eight steps of the ML workflow, with an everyday example and an engineering example. */
export type WorkflowStep = {
	id: string;
	title: string;
	what: string;
	house: string;
	engineering: string;
	/** Longer notes for the "More" pop-up. One paragraph per item. */
	more: string[];
};

export const workflow: WorkflowStep[] = [
	{
		id: 'define',
		title: 'Define the problem',
		what: 'Decide what you want to predict and how you will use the answer.',
		house: 'Predict the sale price of a house.',
		engineering: 'Predict the power a chip uses at given settings, before you measure it.',
		more: [
			'A clear problem says what the model predicts, what it can use as input, and what a good answer looks like.',
			'For example: "Predict power in mW from the supply voltage, clock and workload, with an average error under 50 mW."',
			'If the answer is a number, the task is regression. If it is a category, the task is classification.'
		]
	},
	{
		id: 'collect',
		title: 'Collect data',
		what: 'Gather past examples that include the inputs and, if possible, the answers.',
		house: 'Past sales with size, location and price.',
		engineering:
			'A chip test log with voltage, clock frequency, temperature, switching activity and the measured power.',
		more: [
			'More examples usually help, but only if they are like the cases the model will see later.',
			'Write down how each value was measured, with its unit. Mixed units cause errors later.'
		]
	},
	{
		id: 'clean',
		title: 'Clean data',
		what: 'Fix typing errors, remove repeated rows and deal with empty cells.',
		house: 'Remove a sale entered twice; fix a price typed in rupees instead of lakh.',
		engineering: 'Remove chips with no power reading and repeated rows; fix a voltage typed in mV.',
		more: [
			'Cleaning often takes more time than training.',
			'Common fixes: remove empty rows, remove repeated rows, make units the same, and remove values that cannot be true, such as a switching activity of 150 %.'
		]
	},
	{
		id: 'features',
		title: 'Choose features',
		what: 'Pick the input columns that the model will learn from.',
		house: 'Area, number of bedrooms, age and distance to the city.',
		engineering: 'Supply voltage, clock frequency, temperature and switching activity.',
		more: [
			'A good feature is linked to the answer and is known before you need the prediction.',
			'The tray slot a chip sat in during the test is unlikely to change its power, so it is a weak feature. Clock frequency is a strong one.'
		]
	},
	{
		id: 'split',
		title: 'Split the data',
		what: 'Keep some rows aside to test the model later.',
		house: 'Train on 80 % of past sales and keep 20 % for testing.',
		engineering: 'Train on 230 chips and test on the other 57.',
		more: [
			'The model never sees the test rows during training. This shows how it will do on new data.',
			'Shuffle the rows before you split, so both parts look alike.'
		]
	},
	{
		id: 'train',
		title: 'Train a model',
		what: 'The algorithm looks at the training rows and builds a model.',
		house: 'Linear regression or a random forest.',
		engineering: 'Linear regression for power; logistic regression for pass or fail.',
		more: [
			'Start with a simple model. If it is good enough, you are done. If not, try a more complex one.',
			'Training is usually the fastest step. On this site, the playground trains models in your browser in under a second.'
		]
	},
	{
		id: 'evaluate',
		title: 'Evaluate',
		what: 'Measure how good the predictions are on the test rows.',
		house: 'MAE and R² on the test set.',
		engineering: 'MAE in mW for power; accuracy and recall for pass or fail.',
		more: [
			'If the results are weak, go back. You may need more data, cleaner data or better features.',
			'This is why the workflow is a loop and not a straight line.'
		]
	},
	{
		id: 'deploy',
		title: 'Deploy and monitor',
		what: 'Use the model on new cases and check that it stays accurate.',
		house: 'Price new listings; retrain when market prices change.',
		engineering:
			'Estimate power for new operating points; retrain when the chip moves to a new process.',
		more: [
			'The world changes. A model trained on one process or one batch of boards may be wrong for the next.',
			'Keep measuring some real results and compare them with the predictions.'
		]
	}
];
