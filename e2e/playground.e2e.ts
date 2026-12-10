import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('playground/');
	await page.waitForLoadState('networkidle');
});

const panel = (page: Page) => page.locator('[role="tabpanel"]:not([hidden])');
const status = (page: Page) => panel(page).locator('p[role="status"]');

test('the first regression model trains in the worker and shows its metrics', async ({ page }) => {
	await expect(status(page)).toContainText('Trained on 230 chips, tested on 57.');
	await expect(panel(page).getByText('On average the prediction misses by')).toBeVisible();
	await expect(panel(page).getByText(/Predicted power: \d/)).toBeVisible();
});

test('the same seed gives the same results, and settings changes ask for a retrain', async ({
	page
}) => {
	const mae = panel(page).getByText('On average the prediction misses by');
	await expect(mae).toBeVisible();
	const first = await mae.textContent();
	await panel(page).getByRole('radio', { name: 'Decision tree' }).check();
	await expect(status(page)).toContainText('press Train to update');
	await panel(page).getByRole('button', { name: 'Train' }).click();
	await expect(status(page)).not.toContainText('press Train');
	await expect(mae).not.toHaveText(first ?? '');
	await panel(page).getByRole('button', { name: 'Reset' }).click();
	await expect(mae).toHaveText(first ?? '');
});

test('what-if sliders change the prediction', async ({ page }) => {
	const answer = panel(page).getByText(/Predicted power:/);
	await expect(answer).toBeVisible();
	const before = await answer.textContent();
	await panel(page).getByRole('slider', { name: 'Switching activity' }).fill('55');
	await expect(answer).not.toHaveText(before ?? '');
});

test('errors show inline and move focus to the field', async ({ page }) => {
	await expect(status(page)).toContainText('Trained on');
	for (const name of ['Supply voltage', 'Clock frequency', 'Temperature', 'Switching activity'])
		await panel(page).getByRole('checkbox', { name }).uncheck();
	await panel(page).getByRole('button', { name: 'Train' }).click();
	await expect(panel(page).getByText('Choose at least one feature.')).toBeVisible();
	await expect(panel(page).getByRole('checkbox', { name: 'Supply voltage' })).toBeFocused();

	await panel(page).getByRole('checkbox', { name: 'Switching activity' }).check();
	await panel(page).getByLabel('Random seed').fill('abc');
	await panel(page).getByRole('button', { name: 'Train' }).click();
	await expect(panel(page).getByText('Enter a whole number')).toBeVisible();
	await expect(panel(page).getByLabel('Random seed')).toBeFocused();
	await expect(panel(page).getByLabel('Random seed')).toHaveAttribute('aria-invalid', 'true');
});

test('classification shows a confusion matrix and decision regions', async ({ page }) => {
	await page.getByRole('tab', { name: 'Classification' }).click();
	await expect(status(page)).toContainText('tested on 57');
	await expect(panel(page).getByText('Results on 57 test chips')).toBeVisible();
	await expect(panel(page).getByText(/Decision regions for clock frequency/)).toBeVisible();
	await panel(page).getByRole('checkbox', { name: 'Switching activity' }).check();
	await panel(page).getByRole('button', { name: 'Train' }).click();
	await expect(panel(page).getByText('Choose exactly two features and train again')).toBeVisible();
});

test('clustering groups sensor nodes and lists the averages', async ({ page }) => {
	await page.getByRole('tab', { name: 'Clustering' }).click();
	await expect(status(page)).toContainText('K-means settled');
	await expect(
		panel(page).getByRole('table', { name: 'Average settings in each group' })
	).toBeVisible();
	await panel(page).getByRole('radio', { name: '4' }).check();
	await panel(page).getByRole('button', { name: 'Run K-means' }).click();
	await expect(panel(page).getByRole('cell', { name: 'Group D' })).toBeVisible();
	// The dataset follows the tab, and the other datasets cannot be chosen.
	await expect(page.getByRole('radio', { name: 'sensor_nodes.csv' })).toBeChecked();
	await expect(page.getByRole('radio', { name: 'chips.csv' })).toBeDisabled();
	await expect(page.getByRole('radio', { name: 'supply_voltage_log.csv' })).toBeDisabled();
});

test('anomaly detection flags the chosen share of readings', async ({ page }) => {
	await page.getByRole('tab', { name: 'Anomaly' }).click();
	await expect(status(page)).toContainText('43 readings flagged');
	await panel(page).getByRole('radio', { name: 'Z-score rule' }).check();
	await panel(page).getByRole('slider', { name: 'Share of readings to flag' }).fill('5');
	await panel(page).getByRole('button', { name: 'Train' }).click();
	await expect(status(page)).toContainText('108 readings flagged');
});

test('the data opens and closes under the dataset names', async ({ page }) => {
	await expect(page.getByRole('radio', { name: 'chips.csv' })).toBeChecked();
	const toggle = page.getByRole('button', { name: 'Show the data' });
	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await toggle.click();
	await expect(page.getByRole('table', { name: 'First 10 rows of chips.csv' })).toBeVisible();
	await page.getByRole('button', { name: 'Hide the data' }).click();
	await expect(page.getByRole('table', { name: 'First 10 rows of chips.csv' })).toHaveCount(0);
});
