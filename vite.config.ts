import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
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
});
