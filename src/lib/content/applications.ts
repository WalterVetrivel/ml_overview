/** Where ML is used: everyday examples, then examples from chips and cyber-physical systems. */
export type AppType = 'classification' | 'regression' | 'clustering' | 'anomaly' | 'generative';

export type Application = {
	id: string;
	group: 'everyday' | 'chips' | 'systems';
	title: string;
	/** One or two sentences: what goes in, and what the model gives back. */
	description: string;
	type: AppType;
};

export const typeNames: Record<AppType, string> = {
	classification: 'Classification',
	regression: 'Regression',
	clustering: 'Clustering',
	anomaly: 'Anomaly detection',
	generative: 'Generative'
};

export const applications: Application[] = [
	{
		id: 'spam',
		group: 'everyday',
		title: 'Spam filters',
		description:
			"Classifies an email as spam or not spam, based on features like the words in the email, the sender's domain and its links.",
		type: 'classification'
	},
	{
		id: 'face-unlock',
		group: 'everyday',
		title: 'Face unlock',
		description:
			"Decides from a camera image whether the face is the phone owner's. It uses deep learning.",
		type: 'classification'
	},
	{
		id: 'recommendations',
		group: 'everyday',
		title: 'Recommendations',
		description:
			'Groups people who watch or buy similar things, then suggests what others in your group liked.',
		type: 'clustering'
	},
	{
		id: 'fraud',
		group: 'everyday',
		title: 'Fraud alerts',
		description:
			'Learns your usual card payments by amount, place and time, and raises an alert for one that does not fit.',
		type: 'anomaly'
	},
	{
		id: 'travel-time',
		group: 'everyday',
		title: 'Travel time in map apps',
		description: 'Predicts the minutes to arrive from the route, the time of day and live traffic.',
		type: 'regression'
	},
	{
		id: 'assistants',
		group: 'everyday',
		title: 'Chat assistants',
		description:
			'Writes a reply one word at a time, after learning patterns from a very large amount of text.',
		type: 'generative'
	},
	{
		id: 'power-timing',
		group: 'chips',
		title: 'Power and timing estimates',
		description:
			'Predicts the power and the slowest path delay of a design early, before slow full sign-off runs.',
		type: 'regression'
	},
	{
		id: 'hotspots',
		group: 'chips',
		title: 'Routing hotspot prediction',
		description:
			'Looks at a placed layout and marks the regions likely to have routing congestion or design rule errors.',
		type: 'classification'
	},
	{
		id: 'wafer-maps',
		group: 'chips',
		title: 'Wafer map defects',
		description:
			'Classifies the pattern of failed dies on a wafer test map, such as a ring, a scratch or a centre cluster.',
		type: 'classification'
	},
	{
		id: 'test-outliers',
		group: 'chips',
		title: 'Test outlier screening',
		description:
			'Flags chips whose test readings, such as leakage current, sit far from their neighbours, even when they pass every limit.',
		type: 'anomaly'
	},
	{
		id: 'design-tuning',
		group: 'chips',
		title: 'Design tool tuning',
		description:
			'Learns which synthesis and place-and-route settings give the best power, performance and area, and suggests settings to try.',
		type: 'regression'
	},
	{
		id: 'code-generation',
		group: 'chips',
		title: 'Hardware code assistants',
		description: 'Suggests Verilog or test bench code from a plain description of the circuit.',
		type: 'generative'
	},
	{
		id: 'predictive-maintenance',
		group: 'systems',
		title: 'Predictive maintenance',
		description:
			'Learns normal motor vibration and current, and flags unusual readings days before a bearing fails.',
		type: 'anomaly'
	},
	{
		id: 'battery',
		group: 'systems',
		title: 'Battery state of charge',
		description:
			'Predicts the charge left in a battery from its voltage, current and temperature over time.',
		type: 'regression'
	},
	{
		id: 'device-groups',
		group: 'systems',
		title: 'Grouping IoT devices',
		description:
			'Groups network devices by how often they wake up and how much data they send, without any labels.',
		type: 'clustering'
	},
	{
		id: 'driver-assist',
		group: 'systems',
		title: 'Driver assistance',
		description:
			'Classifies objects in camera and radar data, such as a person, a cyclist or a car, many times a second.',
		type: 'classification'
	},
	{
		id: 'signal-classification',
		group: 'systems',
		title: 'Radio signal recognition',
		description:
			'Recognises the modulation type of a received radio signal from its samples, to share the spectrum better.',
		type: 'classification'
	},
	{
		id: 'smart-grid',
		group: 'systems',
		title: 'Load forecasting',
		description:
			"Predicts tomorrow's electricity demand in each hour from past demand, weather and the day of the week.",
		type: 'regression'
	}
];
