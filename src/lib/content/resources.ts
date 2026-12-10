/** Lab notebooks, further reading and profile links for the Resources and About pages. */

export const LINKEDIN = 'https://www.linkedin.com/in/walter-vetrivel-selvakumar/';
export const GITHUB = 'https://github.com/WalterVetrivel';
/** College website, and the department's LinkedIn page. */
export const COLLEGE = 'https://kiot.ac.in/';
export const DEPARTMENT = 'https://www.linkedin.com/showcase/cse-kiot/posts/';
export const REPOSITORY = 'https://github.com/WalterVetrivel/ml_overview';
/** The shared Google Drive folder with the slides and the lab notebooks. */
export const DRIVE_FOLDER =
	'https://drive.google.com/drive/folders/1126w6wAW2SFarQXWHqo7IeGQCXmPNrEH?usp=sharing';
/** The lab notebooks and their data also live in the repository's labs/ folder. */
export const LABS_FOLDER = `${REPOSITORY}/tree/main/labs`;
/** Opens a notebook from the repository straight in Google Colab. */
const colab = (file: string) =>
	`https://colab.research.google.com/github/WalterVetrivel/ml_overview/blob/main/labs/student/${file}`;

export type Lab = {
	id: string;
	name: string;
	title: string;
	summary: string;
	/** The notebook's own link in Google Drive. */
	href: string;
};

export const labs: Lab[] = [
	{
		id: 'lab-1',
		name: 'Lab 1',
		title: 'Prepare the data',
		summary: 'Load a chip test log, remove empty and repeated rows, and keep the useful columns.',
		href: colab('Lab1_Prepare_the_Data.ipynb')
	},
	{
		id: 'lab-2',
		name: 'Lab 2',
		title: 'Regression and classification',
		summary: 'Predict the power a chip uses, and whether it will pass or fail its timing test.',
		href: colab('Lab2_Regression_and_Classification.ipynb')
	},
	{
		id: 'lab-3',
		name: 'Lab 3',
		title: 'Clustering and anomaly detection',
		summary: 'Put wireless sensor nodes into groups and find unusual supply voltage readings.',
		href: colab('Lab3_Clustering_and_Anomaly_Detection.ipynb')
	},
	{
		id: 'lab-4',
		name: 'Lab 4',
		title: 'How good is the model?',
		summary: 'Measure the models with simple metrics, then make each one better.',
		href: colab('Lab4_Model_Metrics.ipynb')
	}
];

export type Reading = { title: string; source: string; url: string; note: string };

export const papers: Reading[] = [
	{
		title: 'Machine learning for electronic design automation: a survey',
		source:
			'Huang et al. (2021), ACM Transactions on Design Automation of Electronic Systems 26(5)',
		url: 'https://arxiv.org/abs/2102.03357',
		note: 'How ML predicts timing, power, congestion and test results across the chip design flow. Free preprint.'
	},
	{
		title: 'A graph placement methodology for fast chip design',
		source: 'Mirhoseini et al. (2021), Nature 594, 207-212',
		url: 'https://doi.org/10.1038/s41586-021-03544-w',
		note: 'Reinforcement learning places the large blocks of a chip floorplan. Its results are still debated, which makes it a useful case to discuss.'
	},
	{
		title: 'Applications of machine learning to machine fault diagnosis: a review and roadmap',
		source: 'Lei et al. (2020), Mechanical Systems and Signal Processing 138, 106587',
		url: 'https://doi.org/10.1016/j.ymssp.2019.106587',
		note: 'From hand-made features to deep learning for spotting faults in motors and bearings.'
	}
];

export const learning: Reading[] = [
	{
		title: 'Kaggle Learn',
		source: 'kaggle.com',
		url: 'https://www.kaggle.com/learn',
		note: 'Free short courses on Python, machine learning and data science.'
	},
	{
		title: 'Machine Learning Crash Course',
		source: 'developers.google.com',
		url: 'https://developers.google.com/machine-learning/crash-course',
		note: "Google's free beginner course, with short videos and exercises."
	},
	{
		title: 'scikit-learn user guide',
		source: 'scikit-learn.org',
		url: 'https://scikit-learn.org/stable/user_guide.html',
		note: 'The documentation for the Python library the labs use.'
	},
	{
		title: 'Interpretable Machine Learning',
		source: 'Christoph Molnar, christophm.github.io',
		url: 'https://christophm.github.io/interpretable-ml-book/',
		note: 'A free book on explaining what a model has learned: feature importance, partial dependence and SHAP.'
	}
];
