/** The eight pages of the site, in menu order. Paths are relative to the base path. */
export type PageLink = {
	/** Path without a leading slash, for use with resolve(). Empty string is the home page. */
	path: '' | `${string}/`;
	title: string;
	/** One-line description used in meta tags. */
	description: string;
};

export const pages: readonly PageLink[] = [
	{
		path: '',
		title: 'Home',
		description:
			'Learn the basics of machine learning with examples from electronics, embedded systems and chip design.'
	},
	{
		path: 'what-is-ml/',
		title: 'What is ML?',
		description:
			'What machine learning is, how it differs from normal programming, and where it is used.'
	},
	{
		path: 'data/',
		title: 'Data for ML',
		description: 'Why data matters, how to clean it, features and labels, bias, and splitting data.'
	},
	{
		path: 'models/',
		title: 'Training ML models',
		description:
			'Regression, classification, clustering and anomaly detection, with examples to try.'
	},
	{
		path: 'evaluate/',
		title: 'Evaluate and explain',
		description:
			'Check if a model is good enough, choose a threshold, tune a model and explain its predictions.'
	},
	{
		path: 'playground/',
		title: 'Playground',
		description: 'Train small models on simulated chip and sensor data, in your browser.'
	},
	{
		path: 'resources/',
		title: 'Resources',
		description: 'Slides, lab notebooks, further reading and a glossary.'
	},
	{
		path: 'about/',
		title: 'About',
		description: 'Who made this site, and how and why it was built.'
	}
];

export const siteName = 'ML Overview';

/** Where the site is published. Social cards need full URLs. */
export const siteOrigin = 'https://waltervetrivel.github.io';
