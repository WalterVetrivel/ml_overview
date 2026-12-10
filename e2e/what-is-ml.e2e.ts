import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('what-is-ml/');
	// The interactive parts work once the page has hydrated.
	await page.waitForLoadState('networkidle');
});

test.describe('AI rings', () => {
	test('machine learning is chosen at first, and a tap or click changes it', async ({ page }) => {
		const rings = page.getByRole('group', { name: 'AI, machine learning and deep learning' });
		const ml = rings.getByRole('button', { name: 'Machine learning' });
		await expect(ml).toHaveAttribute('aria-pressed', 'true');
		const dl = rings.getByRole('button', { name: 'Deep learning' });
		await dl.click();
		await expect(dl).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('#what-is-ml h3')).toHaveText('Deep learning');
	});

	test('the keyboard can choose a ring', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Keyboard test runs on desktop.');
		await page
			.getByRole('group', { name: 'AI, machine learning and deep learning' })
			.getByRole('button', { name: 'Artificial intelligence' })
			.focus();
		await expect(page.locator('#what-is-ml h3')).toHaveText('Machine learning');
		await page.keyboard.press('Enter');
		await expect(page.locator('#what-is-ml h3')).toHaveText('Artificial intelligence');
	});
});

test.describe('Program and ML comparison', () => {
	test('both diagrams show, one below the other', async ({ page }) => {
		const section = page.locator('#ml-vs-programming');
		const figures = section.locator('figure.flow');
		await expect(figures).toHaveCount(2);
		await expect(figures.first()).toContainText('Traditional programming');
		await expect(figures.nth(1)).toContainText('Thousands of past emails.');
		const [a, b] = await figures.evaluateAll((els) =>
			els.map((e) => e.getBoundingClientRect().top)
		);
		expect(b).toBeGreaterThan(a);
	});
});

test.describe('Workflow loop', () => {
	test('wide screens: step 1 to start, then click and arrow keys', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Phones get the accordion.');
		const loop = page.getByRole('group', { name: /Steps of an ML project/ });
		const first = loop.getByRole('button', { name: /Define the problem/ });
		await expect(first).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('#workflow h3')).toHaveText('1. Define the problem');
		await loop.getByRole('button', { name: /Collect data/ }).click();
		await expect(page.locator('#workflow h3')).toHaveText('2. Collect data');
		await first.click();

		await page.keyboard.press('ArrowLeft');
		const last = loop.getByRole('button', { name: /Deploy and monitor/ });
		await expect(last).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(page.locator('#workflow h3')).toHaveText('8. Deploy and monitor');
	});

	test('the More button opens a dialog', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Phones get the accordion.');
		await page.getByRole('button', { name: /Evaluate/ }).click();
		await page.getByRole('button', { name: /More about this step/ }).click();
		await expect(page.getByRole('dialog', { name: 'Evaluate' })).toBeVisible();
	});

	test('phones: an accordion with one step open at a time', async ({ page, isMobile }) => {
		test.skip(!isMobile, 'Desktop gets the loop.');
		const section = page.locator('#workflow');
		await section.locator('summary', { hasText: 'Collect data' }).tap();
		await section.locator('summary', { hasText: 'Clean data' }).tap();
		await expect(section.locator('details[open]')).toHaveCount(1);
		await expect(section.locator('details[open] summary')).toContainText('Clean data');
	});
});

test.describe('Applications', () => {
	test('filters show one type and announce the count', async ({ page }) => {
		const section = page.locator('#applications');
		const status = section.getByRole('status');
		await expect(status).toHaveText('Showing all 18 examples.');
		const regression = section.getByRole('button', { name: 'Regression', exact: true });
		await regression.click();
		await expect(regression).toHaveAttribute('aria-pressed', 'true');
		await expect(status).toHaveText('Showing 5 of 18 examples: Regression.');
		await expect(section.locator('li.card')).toHaveCount(5);
		await section.getByRole('button', { name: 'All', exact: true }).click();
		await expect(section.locator('li.card')).toHaveCount(18);
	});
});

test.describe('Quiz', () => {
	test('answers count towards the score and can be cleared', async ({ page }) => {
		const quiz = page.locator('#quiz');
		await quiz.getByRole('radio', { name: /Deep learning is part of ML/ }).check();
		await quiz.getByRole('button', { name: 'Check answer' }).first().click();
		await expect(quiz.getByText('1 right so far, 1 of 5 answered.')).toBeVisible();
		await quiz.getByRole('button', { name: 'Start the quiz again' }).click();
		await expect(quiz.getByText('Answer the questions above to see your score.')).toBeVisible();
	});
});

test.describe('Home', () => {
	test('learning paths link to the pages in order', async ({ page }) => {
		await page.goto('');
		const paths = page.getByRole('list').filter({ hasText: 'About 10 minutes' });
		await expect(paths.getByRole('link')).toHaveText([
			'1. What is ML?',
			'2. Data for ML',
			'3. Training ML models',
			'4. Evaluate and explain'
		]);
		await page.getByRole('link', { name: 'Start learning' }).click();
		await expect(page).toHaveURL(/what-is-ml\/$/);
	});
});
