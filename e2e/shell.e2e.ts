import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('display settings', () => {
	test('a saved dark theme applies before the first paint', async ({ page }) => {
		await page.addInitScript(() => {
			localStorage.setItem('color-scheme', 'dark');
			document.addEventListener('DOMContentLoaded', () => {
				(window as unknown as { __scheme: string }).__scheme = getComputedStyle(
					document.documentElement
				).colorScheme;
			});
		});
		await page.goto('');
		const scheme = await page.evaluate(() => (window as unknown as { __scheme: string }).__scheme);
		expect(scheme).toBe('dark');
	});

	test('a bad saved value is ignored', async ({ page }) => {
		await page.addInitScript(() => localStorage.setItem('color-scheme', '"><script>'));
		await page.goto('');
		await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
			'content',
			'light dark'
		);
	});

	test('the theme and motion can be changed and are remembered', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
		await page.goto('');
		const theme = page.getByRole('button', { name: 'Dark theme' });
		const motion = page.getByRole('button', { name: 'Reduce motion' });
		await expect(theme).toHaveAttribute('aria-pressed', 'false');

		await theme.click();
		await expect(theme).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
		await motion.click();
		await expect(motion).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
		const move = await page.evaluate(() =>
			getComputedStyle(document.documentElement).getPropertyValue('--move').trim()
		);
		expect(move).toBe('0');

		await page.reload();
		await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
		await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');

		await expect(theme).toHaveAttribute('aria-pressed', 'true');
		await theme.click();
		await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light');
		await expect(theme).toHaveAttribute('aria-pressed', 'false');
	});

	test('movement is off when the system asks for reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('');
		const read = () =>
			page.evaluate(() => ({
				move: getComputedStyle(document.documentElement).getPropertyValue('--move').trim(),
				scroll: getComputedStyle(document.documentElement).scrollBehavior
			}));
		expect(await read()).toEqual({ move: '0', scroll: 'auto' });

		// "Show animations" overrides the system setting.
		await page.evaluate(() => localStorage.setItem('motion', 'full'));
		await page.reload();
		expect(await read()).toEqual({ move: '1', scroll: 'smooth' });
	});
});

test.describe('style guide in both themes', () => {
	for (const scheme of ['light', 'dark'] as const) {
		test(`has no accessibility issues in the ${scheme} theme`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: scheme });
			await page.goto('styleguide/');
			const results = await new AxeBuilder({ page }).withTags(tags).analyze();
			const serious = results.violations.filter((v) =>
				['serious', 'critical'].includes(v.impact ?? '')
			);
			expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
		});
	}
});

test.describe('page shell', () => {
	test('the page menu works with the keyboard', async ({ page, isMobile }) => {
		test.skip(isMobile, 'The phone layout uses the drawer');
		await page.goto('');
		const link = page.getByRole('navigation', { name: 'Pages' }).getByRole('link', {
			name: 'Data for ML'
		});
		await link.focus();
		await page.keyboard.press('Enter');
		await expect(page.locator('h1')).toHaveText('Data for ML');
	});

	test('the phone drawer opens, closes with Escape and returns focus', async ({
		page,
		isMobile
	}) => {
		test.skip(!isMobile, 'The drawer is for small screens');
		await page.goto('');
		const open = page.getByRole('button', { name: 'Open the page menu' });
		await open.click();
		const drawer = page.getByRole('dialog', { name: 'Page menu' });
		await expect(drawer).toBeVisible();
		await expect(page.getByRole('button', { name: 'Close the page menu' })).toBeFocused();
		await expect(open).toHaveAttribute('aria-expanded', 'true');
		await page.keyboard.press('Escape');
		await expect(drawer).toBeHidden();
		await expect(open).toBeFocused();
		await expect(open).toHaveAttribute('aria-expanded', 'false');
	});

	test('back to top appears after scrolling and moves focus to the heading', async ({ page }) => {
		await page.goto('styleguide/');
		const button = page.getByRole('button', { name: 'Back to top' });
		await expect(button).toBeHidden();
		await page.evaluate(() => window.scrollTo(0, 3000));
		await expect(button).toBeVisible();
		await button.click();
		await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
		await expect(page.locator('main h1:not(dialog h1)')).toBeFocused();
	});

	test('the section menu marks the section in view', async ({ page, isMobile }) => {
		test.skip(isMobile, 'The wide section menu shows on large screens');
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('styleguide/');
		const nav = page.getByRole('navigation', { name: 'On this page' });
		await nav.getByRole('link', { name: 'Quiz' }).click();
		await expect(page.locator('#quiz')).toBeInViewport();
		await expect(nav.getByRole('link', { name: 'Quiz' })).toHaveAttribute('aria-current', 'true');
		await expect(nav.getByRole('link', { name: 'Colours' })).toHaveAttribute(
			'aria-current',
			'false'
		);
	});

	test('the section menu button opens a list on smaller screens', async ({ page, isMobile }) => {
		test.skip(!isMobile, 'Small screens only');
		await page.goto('styleguide/');
		await page.getByRole('button', { name: 'On this page' }).click();
		const menu = page.getByRole('navigation', { name: 'On this page' });
		await menu.getByRole('link', { name: 'Charts' }).click();
		await expect(menu).toBeHidden();
		await expect(page.locator('#charts')).toBeInViewport();
	});
});

test.describe('components', () => {
	test('the modal takes focus, closes with Escape and returns focus', async ({ page }) => {
		await page.goto('styleguide/');
		const trigger = page.getByRole('button', { name: 'Read more in a pop-up' });
		await trigger.click();
		const dialog = page.getByRole('dialog', { name: 'How a model learns' });
		await expect(dialog).toBeVisible();
		await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		await expect(trigger).toBeFocused();
	});

	test('a glossary term shows its meaning on focus and hides with Escape', async ({
		page,
		isMobile
	}) => {
		test.skip(isMobile, 'Keyboard check');
		await page.goto('styleguide/');
		await page.waitForLoadState('networkidle');
		const term = page.getByRole('button', { name: 'feature', exact: true });
		await term.focus();
		await page.keyboard.press('Enter');
		const tip = page.getByRole('tooltip').filter({ hasText: 'One input column' });
		await expect(tip).toBeVisible();
		await expect(term).toHaveAttribute('aria-expanded', 'true');
		await page.keyboard.press('Escape');
		await expect(tip).toBeHidden();
		await expect(term).toHaveAttribute('aria-expanded', 'false');
	});

	test('tabs move with the arrow keys', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Keyboard check');
		await page.goto('styleguide/');
		const regression = page.getByRole('tab', { name: 'Regression' });
		await regression.focus();
		await page.keyboard.press('ArrowRight');
		const classification = page.getByRole('tab', { name: 'Classification' });
		await expect(classification).toBeFocused();
		await expect(classification).toHaveAttribute('aria-selected', 'true');
		await expect(page.getByRole('tabpanel', { name: 'Classification' })).toBeVisible();
		await expect(page.getByText('Regression predicts a number')).toBeHidden();
	});

	test('a quiz answer is checked and remembered', async ({ page }) => {
		await page.goto('styleguide/');
		const quiz = page.getByRole('form', { name: /power a chip uses/ });
		await quiz.getByRole('radio', { name: 'Classification' }).check();
		await quiz.getByRole('button', { name: 'Check answer' }).click();
		await expect(quiz.getByRole('status')).toContainText('Not quite.');
		await quiz.getByRole('radio', { name: 'Regression' }).check();
		await quiz.getByRole('button', { name: 'Check answer' }).click();
		await expect(quiz.getByRole('status')).toContainText('Correct.');
		await page.reload();
		await expect(quiz.getByRole('radio', { name: 'Regression' })).toBeChecked();
		await expect(quiz.getByRole('status')).toContainText('Correct.');
	});

	test('the slider shows its value with the unit', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Keyboard check');
		await page.goto('styleguide/');
		const slider = page.locator('#controls').getByRole('slider', { name: 'Supply voltage' });
		await slider.focus();
		await page.keyboard.press('ArrowRight');
		await expect(slider).toHaveAttribute('aria-valuetext', '1.01 V');
	});
});
