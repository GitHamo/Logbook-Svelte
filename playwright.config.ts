import { defineConfig, devices } from '@playwright/test';
import { API_URL, APP_URL } from './e2e/settings.ts';

// `--var` wins over wrangler.jsonc, .dev.vars and .env, so the app only knows the local servers.
const serveApp = [
	'npx wrangler dev',
	`--ip ${new URL(APP_URL).hostname} --port ${new URL(APP_URL).port}`,
	`--var PUBLIC_APP_URL:${APP_URL}`,
	`--var PUBLIC_APP_RESOURCES_API_URL:${API_URL}`
].join(' ');

export default defineConfig({
	testDir: 'e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	globalSetup: './e2e/global-setup.ts',
	// `wrangler dev` can take half a second for each request.
	timeout: 60_000,
	expect: { timeout: 10_000 },

	use: {
		...devices['Desktop Chrome'],
		baseURL: APP_URL,
		timezoneId: 'Europe/Berlin',
		trace: 'retain-on-failure'
	},

	// A server that is already running may use other addresses, so neither is reused.
	webServer: [
		{
			name: 'Mock API',
			command: 'node e2e/mock-api.ts',
			url: `${API_URL}/up`,
			reuseExistingServer: false
		},
		{
			name: 'App',
			command: `npm run build && ${serveApp}`,
			url: `${APP_URL}/login`,
			reuseExistingServer: false,
			timeout: 180_000
		}
	]
});
