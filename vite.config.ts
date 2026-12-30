import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

// The adapter copies `vars` from wrangler.jsonc, the live addresses, into every variable that is not
// in process.env. Set them first, so that `npm run dev` only uses the shell, .env or the fallbacks.
function keepLiveVarsOutOfDev(mode: string) {
	const env = loadEnv(mode, process.cwd(), 'PUBLIC_');

	for (const name of ['PUBLIC_APP_URL', 'PUBLIC_APP_RESOURCES_API_URL']) {
		process.env[name] ??= env[name] ?? '';
	}
}

export default defineConfig(({ command, mode, isPreview }) => {
	if (command === 'serve' && !isPreview) keepLiveVarsOutOfDev(mode);

	return {
		plugins: [
			sveltekit({
				preprocess: vitePreprocess(),
				// Builds a Cloudflare Worker (with static assets) into .svelte-kit/cloudflare.
				// See wrangler.jsonc and https://svelte.dev/docs/kit/adapter-cloudflare
				adapter: adapter()
			}),
			tailwindcss()
		],
		build: {
			target: 'esnext'
		}
	};
});
