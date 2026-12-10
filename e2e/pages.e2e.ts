import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { pages } from '../src/lib/content/pages.ts';

const base = '/ml_overview';

const routes = [
	...pages.map((p) => ({
		path: p.path,
		title: p.title,
		heading: p.path === '' ? 'An overview of machine learning' : p.title
	})),
	{ path: 'styleguide/', title: 'Style guide', heading: 'Style guide' }
];

/** Collects console errors and CSP violations while a page loads. */
function watchProblems(page: Page): string[] {
	const problems: string[] = [];
	page.on('console', (msg) => {
		if (msg.type() === 'error') problems.push(`console: ${msg.text()}`);
	});
	page.on('pageerror', (err) => problems.push(`page error: ${err.message}`));
	return problems;
}

async function cspViolations(page: Page): Promise<string[]> {
	return page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? []);
}

for (const route of routes) {
	test.describe(`${route.title} (/${route.path})`, () => {
		test.beforeEach(async ({ page }) => {
			await page.addInitScript(() => {
				const list: string[] = [];
				(window as unknown as { __csp: string[] }).__csp = list;
				document.addEventListener('securitypolicyviolation', (e) => {
					list.push(`${e.violatedDirective}: ${e.blockedURI}`);
				});
			});
		});

		test('loads under the base path with one h1 and no errors', async ({ page }) => {
			const problems = watchProblems(page);
			const response = await page.goto(route.path);
			expect(response?.status()).toBe(200);
			// Modal dialogs have their own h1, so only count headings outside dialogs.
			const h1 = page.locator('h1:not(dialog h1)');
			await expect(h1).toHaveCount(1);
			await expect(h1).toHaveText(route.heading);
			await expect(page.locator('html')).toHaveAttribute('lang', 'en');
			await page.waitForLoadState('networkidle');
			// Wide content such as tables scrolls inside its own box, never the whole page.
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(overflow).toBeLessThanOrEqual(0);
			expect(problems).toEqual([]);
			expect(await cspViolations(page)).toEqual([]);
		});

		test('has a Content Security Policy meta tag', async ({ page }) => {
			await page.goto(route.path);
			const csp = await page
				.locator('meta[http-equiv="content-security-policy"]')
				.getAttribute('content');
			expect(csp).toContain("default-src 'none'");
			expect(csp).toContain("object-src 'none'");
			expect(csp).not.toContain('unsafe-eval');
		});

		test('has no serious or critical accessibility issues', async ({ page }) => {
			await page.goto(route.path);
			const results = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
				.analyze();
			const serious = results.violations.filter(
				(v) => v.impact === 'serious' || v.impact === 'critical'
			);
			expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
		});

		test('internal links keep the base path', async ({ page }) => {
			await page.goto(route.path);
			const hrefs = await page
				.locator('a[href]')
				.evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
			// A root-relative link must include the GitHub Pages base path.
			const bare = hrefs.filter(
				(h) => h.startsWith('/') && !h.startsWith('//') && !h.startsWith(`${base}/`)
			);
			expect(bare).toEqual([]);
		});
	});
}

test('every menu link opens its page', async ({ page, isMobile }) => {
	await page.goto('');
	const nav = page.getByRole('navigation', { name: 'Pages' });
	for (const p of pages) {
		// On phones the page menu is in a drawer that closes after each link.
		if (isMobile) await page.getByRole('button', { name: 'Open the page menu' }).click();
		await nav.getByRole('link', { name: p.title, exact: true }).click();
		await expect(page.locator('h1:not(dialog h1)')).toHaveText(
			p.path === '' ? 'An overview of machine learning' : p.title
		);
		if (isMobile) await page.getByRole('button', { name: 'Open the page menu' }).click();
		await expect(nav.getByRole('link', { name: p.title, exact: true })).toHaveAttribute(
			'aria-current',
			'page'
		);
		if (isMobile) await page.keyboard.press('Escape');
	}
});

test('skip link moves focus to the main content', async ({ page, browserName }) => {
	test.skip(browserName !== 'chromium', 'Keyboard check runs in Chromium');
	await page.goto('');
	await page.keyboard.press('Tab');
	const skip = page.getByRole('link', { name: 'Skip to content' });
	await expect(skip).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.locator('main')).toBeFocused();
});

test('unknown pages show the not-found page', async ({ page }) => {
	const response = await page.goto('this-page-does-not-exist/');
	expect(response?.status()).toBe(404);
	await expect(page.locator('h1')).toHaveText('Page not found');
});
