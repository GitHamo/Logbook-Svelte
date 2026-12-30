# Extra rules for the auditor in this project

- `commands.static` is not set, because `npm run check` still fails on `main` (#43). Run it yourself and look for errors
  that point at real defects. Do not report again that it fails.
- To run the app, start the mock of the API with `node e2e/mock-api.ts` and then the dev server, with
  `PUBLIC_APP_RESOURCES_API_URL` set to the address of the mock and `PUBLIC_APP_URL` to the address of the dev server.
  `e2e/settings.ts` has the address of the mock and the password it takes, with any email. Without `PUBLIC_APP_URL`,
  `/api` answers 403 on any port but 5173. Never use the addresses in `wrangler.jsonc`: they are the live system.
- The mock has simpler statistics than the API: only days with an entry, and no streaks. Do not report that as a defect.
- This repository is public and the API is private. Describe only what the API accepts and answers.
