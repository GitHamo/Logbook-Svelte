// The local servers of a test run. The Playwright config, the mock and the tests all read them here,
// so that the app never falls back to the live addresses in wrangler.jsonc.
export const APP_URL = 'http://127.0.0.1:4173';
export const API_URL = 'http://127.0.0.1:4174';

// The mock takes any email with this password.
export const PASSWORD = 'mock-password';
