# Extra rules for the auditor in this project

- `commands.static` is not set, because `npm run check` still fails on `main` (#43). Run it yourself and look for errors
  that point at real defects. Do not report again that it fails.
- To run the app, start a small stand-in for the API and then the dev server, with `PUBLIC_APP_RESOURCES_API_URL` set to the
  address of the stand-in and `PUBLIC_APP_URL` to the address of the dev server. Without the second one, `/api` answers 403
  on any port but 5173. Never use the addresses in `wrangler.jsonc`: they are the live system.
- This repository is public and the API is private. Describe only what the API accepts and answers.
