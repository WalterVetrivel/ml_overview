/** Quiz questions, stored as plain data. Each explanation can point to the section it tests. */
export type QuizQuestion = {
	id: string;
	question: string;
	options: { text: string; correct?: boolean; explain: string }[];
	/** Section id on the same page, for "Read the section" links. */
	section?: string;
};

export const whatIsMlQuiz: QuizQuestion[] = [
	{
		id: 'wiml-1',
		question: 'How are AI, machine learning and deep learning related?',
		section: 'what-is-ml',
		options: [
			{
				text: 'Deep learning is part of ML, and ML is part of AI.',
				correct: true,
				explain: 'ML is one way to build AI, and deep learning is one family of ML methods.'
			},
			{
				text: 'They are three names for the same thing.',
				explain: 'They are nested. Deep learning sits inside ML, which sits inside AI.'
			},
			{
				text: 'AI is part of ML, and ML is part of deep learning.',
				explain: 'This is the wrong way round. AI is the widest of the three.'
			}
		]
	},
	{
		id: 'wiml-2',
		question: 'In machine learning, what do we give the computer?',
		section: 'ml-vs-programming',
		options: [
			{
				text: 'Rules and data, and it gives us answers.',
				explain: 'That is traditional programming. A person writes the rules.'
			},
			{
				text: 'Data and answers, and it gives us a model.',
				correct: true,
				explain: 'The algorithm finds the rules from examples. The result is a model.'
			},
			{
				text: 'Only a model, and it gives us data.',
				explain: 'The model is what we get out of training, not what we put in.'
			}
		]
	},
	{
		id: 'wiml-3',
		question:
			'A model predicts whether a chip will pass or fail its timing test. Which type of task is this?',
		section: 'types',
		options: [
			{
				text: 'Regression',
				explain: 'Regression predicts a number. Pass or fail is a category.'
			},
			{
				text: 'Classification',
				correct: true,
				explain: 'The answer is a category, pass or fail, so it is classification.'
			},
			{
				text: 'Clustering',
				explain:
					'Clustering has no answers to learn from. Here every past chip has a pass or fail label.'
			},
			{
				text: 'Reinforcement learning',
				explain:
					'Reinforcement learning learns from rewards over many tries. Here we learn from labelled examples.'
			}
		]
	},
	{
		id: 'wiml-4',
		question:
			'You have logs from IoT devices but no device types. You want to find groups of similar devices. What do you use?',
		section: 'types',
		options: [
			{
				text: 'Supervised learning',
				explain: 'Supervised learning needs a label for each example. These devices have none.'
			},
			{
				text: 'Unsupervised learning',
				correct: true,
				explain: 'Clustering is unsupervised. It finds groups without labels.'
			},
			{
				text: 'Reinforcement learning',
				explain: 'There are no actions or rewards here, only rows of data.'
			}
		]
	},
	{
		id: 'wiml-5',
		question:
			'Your model does badly on the test data. Which step of the workflow do you go back to?',
		section: 'workflow',
		options: [
			{
				text: 'None. Deploy it and see what happens.',
				explain: 'A weak model gives wrong answers on real cases. Fix it first.'
			},
			{
				text: 'Collect, clean or choose features again.',
				correct: true,
				explain:
					'The workflow is a loop. Better data or better features often help more than a new algorithm.'
			},
			{
				text: 'Split the data again until the score is better.',
				explain:
					'Changing the split to get a better score hides the problem. The model is still weak.'
			}
		]
	}
];

export const dataQuiz: QuizQuestion[] = [
	{
		id: 'data-1',
		question: 'Your chip test log has the same chip recorded twice. What should you do?',
		section: 'cleaning',
		options: [
			{
				text: 'Remove the repeat.',
				correct: true,
				explain: 'A repeated row makes that chip count twice, which skews the model.'
			},
			{
				text: 'Keep both. More rows always help.',
				explain: 'More rows help only when they are new examples. A copy adds nothing new.'
			},
			{
				text: 'Delete the whole log and start again.',
				explain: 'That throws away good data. Fix the one problem instead.'
			}
		]
	},
	{
		id: 'data-2',
		question: 'You want to predict the power a chip uses. What is the label?',
		section: 'features-labels',
		options: [
			{
				text: 'Power (mW)',
				correct: true,
				explain: 'The label is the answer you want to predict.'
			},
			{
				text: 'Clock frequency (MHz)',
				explain: 'Clock frequency is an input that helps predict power, so it is a feature.'
			},
			{
				text: 'Chip ID',
				explain: 'An ID only names the row. It tells the model nothing about power.'
			}
		]
	},
	{
		id: 'data-3',
		question:
			'You add "supply current measured in the test" as a feature for predicting power. What is wrong?',
		section: 'features-labels',
		options: [
			{
				text: 'It leaks the answer: you only know it after the test.',
				correct: true,
				explain:
					'A feature known only after the outcome makes the model look great in testing and useless in practice.'
			},
			{
				text: 'Nothing. Any column that relates to power is a good feature.',
				explain: 'A good feature must also be known before you predict.'
			},
			{
				text: 'It is a number, and features must be categories.',
				explain: 'Features can be numbers or categories.'
			}
		]
	},
	{
		id: 'data-4',
		question:
			'Boards that failed in the field are never logged. What will a model trained on the log find hard?',
		section: 'bias',
		options: [
			{
				text: 'Learning what causes a board to fail.',
				correct: true,
				explain:
					'Like the planes that never came back, the failures are missing from the data, so the model never sees them.'
			},
			{
				text: 'Predicting the power of good boards.',
				explain: 'Good boards are in the log, so the model can learn from them.'
			},
			{
				text: 'Nothing. Failed boards do not matter.',
				explain: 'Failures are often what you most want the model to warn you about.'
			}
		]
	},
	{
		id: 'data-5',
		question: 'Why do we keep a test set aside and not train on it?',
		section: 'splitting',
		options: [
			{
				text: 'To get an honest score on examples the model has not seen.',
				correct: true,
				explain: 'Like an exam with new questions, unseen data shows what the model really learned.'
			},
			{
				text: 'To make training faster.',
				explain: 'It does make training a little faster, but that is not the reason.'
			},
			{
				text: 'Because the test rows are lower quality.',
				explain: 'The split is random, so both sets hold a similar mix of rows.'
			}
		]
	}
];

export const modelsQuiz: QuizQuestion[] = [
	{
		id: 'models-1',
		question: 'You want to predict the charge left in a battery, in %. Which type of task is this?',
		section: 'regression',
		options: [
			{
				text: 'Regression',
				correct: true,
				explain: 'Charge left is a number, so this is regression.'
			},
			{
				text: 'Classification',
				explain: 'Classification predicts a category, such as pass or fail.'
			},
			{
				text: 'Clustering',
				explain: 'Clustering has no answer to predict. Here we have one: the charge.'
			}
		]
	},
	{
		id: 'models-2',
		question: 'A model has an MAE of 30 mW on the test chips. What does this mean?',
		section: 'regression',
		options: [
			{
				text: 'On average, its power predictions miss by 30 mW.',
				correct: true,
				explain: 'MAE is the average size of a miss, in the unit of the label.'
			},
			{
				text: 'It is right 30 % of the time.',
				explain: 'MAE is not a percentage. It is in mW here.'
			},
			{
				text: 'Its biggest miss is 30 mW.',
				explain: 'MAE is an average. Some misses are bigger, some smaller.'
			}
		]
	},
	{
		id: 'models-3',
		question:
			'Shipping a faulty chip to a customer is very costly. Which number should you watch most closely?',
		section: 'classification',
		options: [
			{
				text: 'Recall',
				correct: true,
				explain: 'Recall is the share of real failures the model catches. Each miss lowers it.'
			},
			{
				text: 'Precision',
				explain: 'Precision matters when false alarms are costly. Here the misses are the problem.'
			},
			{
				text: 'Accuracy',
				explain:
					'Accuracy can look high even when many failures are missed, because most chips pass.'
			}
		]
	},
	{
		id: 'models-4',
		question:
			'You have sensor nodes with measurements but no labels, and want to find groups. Which algorithm fits?',
		section: 'clustering',
		options: [
			{ text: 'K-means', correct: true, explain: 'K-means groups points without any labels.' },
			{ text: 'Linear regression', explain: 'Linear regression needs a number to predict.' },
			{
				text: 'Logistic regression',
				explain: 'Logistic regression needs a known class for each row.'
			}
		]
	},
	{
		id: 'models-5',
		question: 'Training error is 0.5 and test error is 9. What is most likely happening?',
		section: 'fitting',
		options: [
			{
				text: 'Overfitting: the model learned the noise in the training data.',
				correct: true,
				explain: 'A training score much better than the test score is the warning sign.'
			},
			{
				text: 'Underfitting: the model is too simple.',
				explain: 'An underfitting model does badly on the training data too.'
			},
			{
				text: 'A good fit.',
				explain: 'A good fit does about as well on new data as on training data.'
			}
		]
	},
	{
		id: 'models-6',
		question: 'Which algorithm finds unusual readings by cutting the data at random?',
		section: 'algorithms',
		options: [
			{
				text: 'Isolation Forest',
				correct: true,
				explain: 'Unusual points are cut off from the rest in very few random splits.'
			},
			{ text: 'Random forest', explain: 'A random forest is many trees voting on a label.' },
			{
				text: 'K-nearest neighbours',
				explain: 'KNN predicts from the most similar known examples.'
			}
		]
	}
];

export const evaluateQuiz: QuizQuestion[] = [
	{
		id: 'eval-1',
		question:
			'Only 3 in 100 chips fail. A model says "pass" for every chip. What is its accuracy, and is it useful?',
		section: 'accuracy-trap',
		options: [
			{
				text: '97 %, and it is useless: it catches none of the failures.',
				correct: true,
				explain: 'With rare failures, accuracy looks high even when recall is zero.'
			},
			{
				text: '97 %, so it is ready to use.',
				explain: 'It never warns about a single faulty chip. Check recall as well.'
			},
			{
				text: '3 %, because it is wrong about every failure.',
				explain: 'It is right about the 97 chips that pass, so accuracy is 97 %.'
			}
		]
	},
	{
		id: 'eval-2',
		question: 'Which set should you use only once, at the very end?',
		section: 'validation',
		options: [
			{
				text: 'The test set.',
				correct: true,
				explain: 'Using it again and again to pick settings makes its score too hopeful.'
			},
			{
				text: 'The validation set.',
				explain: 'The validation set is for comparing settings, so you use it many times.'
			},
			{
				text: 'The training set.',
				explain: 'The model learns from the training set, so it is used every time you train.'
			}
		]
	},
	{
		id: 'eval-3',
		question:
			'A missed faulty chip costs ₹2,000 and a false alarm costs ₹200. Which way should you move the threshold from 50 %?',
		section: 'thresholds',
		options: [
			{
				text: 'Lower, so the model catches more failures.',
				correct: true,
				explain:
					'Misses cost ten times more than false alarms, so accept more alarms to miss fewer.'
			},
			{
				text: 'Higher, so the model raises fewer alarms.',
				explain: 'That lowers the cheap mistake and raises the costly one.'
			},
			{
				text: 'Keep it at 50 %. It is always the right choice.',
				explain: '50 % is only a habit. Choose the threshold from what each mistake costs.'
			}
		]
	},
	{
		id: 'eval-4',
		question: 'Which of these is a hyperparameter?',
		section: 'tuning',
		options: [
			{
				text: 'The maximum depth of a decision tree.',
				correct: true,
				explain: 'You set it before training. The model does not learn it from the data.'
			},
			{
				text: 'The slope of a fitted line.',
				explain: 'The model learns the slope from the data, so it is a parameter.'
			},
			{
				text: 'The power of chip C042.',
				explain: 'That is a value in the data, not a setting of the model.'
			}
		]
	},
	{
		id: 'eval-5',
		question:
			'Shuffling the clock column barely changes the delay model, but it ruins the power model. What does this tell you?',
		section: 'explain',
		options: [
			{
				text: 'The power model relies on the clock; the delay model hardly uses it.',
				correct: true,
				explain: 'Permutation importance measures how much a model relies on each feature.'
			},
			{
				text: 'The clock column has errors in it.',
				explain: 'Shuffling tests the model, not the data. The column is fine.'
			},
			{
				text: 'Raising the clock will lower the delay.',
				explain: 'Importance shows what a model uses, not cause and effect.'
			}
		]
	}
];
