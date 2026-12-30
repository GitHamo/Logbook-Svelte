# Logbook Frontend

## Overview

Logbook Frontend is a web application built using Svelte, a lightweight JavaScript framework for building fast and efficient web applications. This project provides a user-friendly interface for managing logbook entries, allowing users to track and analyze their activities.

## Features

-   User authentication and authorization
-   Logbook entry management (create, read, update, delete)
-   Activity tracking and analysis
-   Support for multiple logbook types (e.g. count, toggle)
-   Keyboard navigation for easy date selection
-   Responsive design for mobile and desktop devices

## Getting Started

### Prerequisites

-   Node.js 22.19 or higher (required by Wrangler)
-   npm

### Installation

1.  Install dependencies:  `npm install`
2.  Start the development server:  `npm run dev` or `npm run dev -- --open` # or start the server and open the app in a new browser tab

### Building and Deploying (Cloudflare Workers)

The app is built with `@sveltejs/adapter-cloudflare` and deployed as a Cloudflare Worker with static assets. Worker settings live in `wrangler.jsonc`.

1.  Log in to Cloudflare once:  `npx wrangler login`
2.  Set the environment variables (see below) in `wrangler.jsonc` under `vars`, or in the Cloudflare dashboard.
3.  Build and deploy:  `npm run deploy` (runs `vite build && wrangler deploy`)

To deploy automatically on every push, connect the repo in the Cloudflare dashboard (Workers Builds) with build command `npm run build` and deploy command `npx wrangler deploy`. The Worker name must match `name` in `wrangler.jsonc`.

To run the production build locally in the Workers runtime:  `npm run preview`

#### Environment variables

Both are declared in `src/env.ts` and read at runtime through `$app/env/public`, so they are Worker variables, not build-time values.

| Variable | Purpose |
| --- | --- |
| `PUBLIC_APP_URL` | Public URL of this app. Used as an allowed origin for the `/api/*` routes. |
| `PUBLIC_APP_RESOURCES_API_URL` | Base URL of the Logbook API. Falls back to `http://localhost:8000` when unset. |

For local development, put them in a `.env` file. For `npm run preview` (wrangler dev), put overrides in `.dev.vars`.

### Testing

1.  Install the browser once:  `npx playwright install chromium`
2.  Run the end-to-end tests:  `npm test`

This builds the app, serves the Worker on port 4173 and a mock of the Logbook API (`e2e/mock-api.ts`) on port 4174. It needs no `.env` file and no running API. The addresses of both are set on the command line, so the tests never use the live addresses in `wrangler.jsonc`. Both ports must be free.

## Project Structure

-   `src`: Source code for the application
-   `src/routes`: Route definitions for the application
-   `src/components`: Reusable UI components
-   `src/stores`: Global state management using Svelte stores
-   `src/types`: Type definitions for the application
-   `static`: Static assets (e.g. images, fonts)

## License

This project is licensed under the MIT License. See the  [LICENSE file](https://file+.vscode-resource.vscode-cdn.net/c%3A/Users/h3ll-lpt/.vscode/extensions/codeium.codeium-1.42.7/dist/LICENSE)  for details.

## Acknowledgments

-   Svelte:  [https://svelte.dev](https://svelte.dev/)
-   Svelte Kit:  [https://kit.svelte.dev](https://kit.svelte.dev/)
-   Moment.js:  [https://momentjs.com](https://momentjs.com/)
