import { describe, expect, it } from 'vitest';
import { pages } from './pages.ts';

describe('pages', () => {
	it('lists the eight pages in menu order', () => {
		expect(pages.map((p) => p.title)).toEqual([
			'Home',
			'What is ML?',
			'Data for ML',
			'Training ML models',
			'Evaluate and explain',
			'Playground',
			'Resources',
			'About'
		]);
	});

	it('uses relative paths so the GitHub Pages base path is kept', () => {
		for (const page of pages) {
			expect(page.path.startsWith('/')).toBe(false);
			expect(page.path === '' || page.path.endsWith('/')).toBe(true);
		}
	});

	it('has unique paths and a description for every page', () => {
		expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length);
		for (const page of pages) expect(page.description.length).toBeGreaterThan(20);
	});
});
