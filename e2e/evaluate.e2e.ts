import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('evaluate/');
	await page.waitForLoadState('networkidle');
});

test.describe('Threshold and cost', () => {
	test('the threshold and the costs change the total cost', async ({ page }) => {
		const section = page.locator('#thresholds');
		const answer = section.getByText(/Total cost at/);
		await expect(answer).toContainText('The cheapest threshold is');
		const before = await answer.textContent();
		await section.getByRole('slider', { name: 'Threshold' }).fill('0.2');
		await expect(answer).not.toHaveText(before ?? '');
		const mid = await answer.textContent();
		await section.getByRole('slider', { name: 'Cost of a false alarm' }).fill('1000');
		await expect(answer).not.toHaveText(mid ?? '');
	});
});

test.describe('Permutation importance', () => {
	test('voltage matters most for delay, and the label can be switched', async ({ page }) => {
		const section = page.locator('#explain');
		const summary = section.getByText(/Shuffling/).first();
		await section.getByRole('radio', { name: 'Path delay' }).check();
		await expect(summary).toContainText('supply voltage');
		await section.getByRole('radio', { name: 'Power' }).check();
		await expect(summary).toContainText('mW');
	});
});
