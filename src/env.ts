import { defineEnvVars } from '@sveltejs/kit/env';

// Both are read at runtime (Worker `vars` in wrangler.jsonc) and may be unset, for example in local development.
export const variables = defineEnvVars({
	PUBLIC_APP_URL: {
		public: true,
		schema: (value) => value,
		description: 'Public URL of this app, an allowed origin for the /api/* routes'
	},
	PUBLIC_APP_RESOURCES_API_URL: {
		public: true,
		schema: (value) => value,
		description: 'Base URL of the Logbook API, http://localhost:8000 when unset'
	}
});
