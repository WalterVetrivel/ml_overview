import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
import { announcerStyleHash, settingsScriptHash } from './scripts/csp.ts';

// The site is served from https://waltervetrivel.github.io/ml_overview/.
// In CI, actions/configure-pages provides BASE_PATH; locally it is empty.
const base = process.env.BASE_PATH ?? '';

export default defineConfig({
	plugins: [
		// mdsvex 1.x is a Vite plugin and must come before sveltekit().
		mdsvex({ extensions: ['.md'] }),
		sveltekit({
			extensions: ['.svelte', '.md'],
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: '404.html' }),
			paths: { base: base as '' | `/${string}` },
			// Prerendered pages get this policy as a <meta http-equiv> tag, with hashes for
			// SvelteKit's own inline scripts. GitHub Pages cannot send headers, so
			// frame-ancestors, report-to and sandbox are not available here.
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['none'],
					'script-src': ['self', settingsScriptHash()],
					'worker-src': ['self'],
					'style-src': ['self', 'unsafe-hashes', announcerStyleHash()],
					'img-src': ['self', 'data:'],
					'font-src': ['self'],
					'connect-src': ['self'],
					'manifest-src': ['self'],
					'base-uri': ['none'],
					'form-action': ['none'],
					'object-src': ['none'],
					'upgrade-insecure-requests': true,
					'require-trusted-types-for': ['script'],
					// Trusted Types: Svelte's own policy, and one that only allows the playground's worker file.
					'trusted-types': ['svelte-trusted-html', 'ml-worker']
				}
			}
		})
	],
	// The playground's model worker is a module worker (Baseline since 2023), so it can use imports.
	worker: { format: 'es' },
	build: {
		// Browsers that support light-dark() natively, so the CSS minifier keeps it as written
		// instead of rewriting it into a variable hack that ignores the saved theme choice.
		cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5']
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'unit',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}', 'scripts/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}', 'src/**/*.e2e.{js,ts}']
				}
			}
		]
	}
});
