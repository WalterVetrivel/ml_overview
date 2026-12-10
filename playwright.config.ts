import { defineConfig, devices } from '@playwright/test';

// Tests run against the production build, served under the same base path as GitHub Pages.
const base = '/ml_overview';

export default defineConfig({
	testDir: 'e2e',
	testMatch: '**/*.e2e.ts',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['github'], ['list']] : 'list',
	use: {
		baseURL: `http://localhost:4173${base}/`,
		// Optional: point at an already installed Chromium where browser downloads are blocked.
		launchOptions: process.env.PW_CHROMIUM_PATH
			? { executablePath: process.env.PW_CHROMIUM_PATH }
			: {}
	},
	webServer: {
		command: 'npm run build && npm run preview -- --port 4173 --strictPort',
		// The preview server reads the base path from the config too, so both steps need it.
		env: { BASE_PATH: base },
		url: `http://localhost:4173${base}/`,
		reuseExistingServer: !process.env.CI,
		timeout: 180_000
	},
	projects: [
		{
			name: 'desktop',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } }
		},
		{ name: 'phone', use: { ...devices['Pixel 7'] } }
	]
});
