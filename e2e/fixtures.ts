import { test as base, expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { API_URL, APP_URL, PASSWORD } from './settings.ts';

export { expect };

type LogType = 'count' | 'toggle' | 'money';
const LOG_TYPES: Record<LogType, number> = { count: 10, toggle: 20, money: 30 };

type Fixtures = {
	/** An account of its own for each test, so that tests do not share data. */
	email: string;
	/** Adds a book to the test's account, with values by day (DD-MM-YYYY). */
	addBook: (name: string, type: LogType, entries?: Record<string, number>) => Promise<void>;
	/** Fails the test when the browser asks for anything but the app. */
	onlyLocalRequests: void;
};

export const test = base.extend<Fixtures>({
	// eslint-disable-next-line no-empty-pattern
	email: async ({}, use) => {
		await use(`${randomUUID()}@example.test`);
	},

	addBook: async ({ email }, use) => {
		let token: string | undefined;

		const call = async (method: string, path: string, body?: object) => {
			const response = await fetch(`${API_URL}/api${path}`, {
				method,
				headers: { Authorization: `Bearer ${token}` },
				body: body && JSON.stringify(body)
			});
			if (!response.ok) throw new Error(`${method} ${path}: ${response.status}`);
			return response.status === 204 ? undefined : response.json();
		};

		await use(async (name, type, entries = {}) => {
			token ??= (await call('POST', '/tokens/create', { email, password: PASSWORD })).token;
			await call('POST', '/log/books', { name, log_type: LOG_TYPES[type], color: '#3366ff' });

			const { items } = await call('GET', '/log/books');
			const { id } = items.find((book: { name: string }) => book.name === name);
			for (const [day, value] of Object.entries(entries)) {
				await call('PUT', `/log/books/${id}/entries/${day}`, { value });
			}
		});
	},

	onlyLocalRequests: [
		async ({ context }, use) => {
			const foreign: string[] = [];
			await context.route(
				(url) => url.origin !== APP_URL,
				(route) => {
					foreign.push(route.request().url());
					return route.abort();
				}
			);
			await use();
			expect(foreign, 'requests to other servers').toEqual([]);
		},
		{ auto: true }
	]
});

export async function logIn(page: Page, email: string) {
	// The form only works once its scripts have run, and nothing on the page shows when that is.
	await page.goto('/login', { waitUntil: 'networkidle' });
	await page.getByPlaceholder('Email...').fill(email);
	await page.getByPlaceholder('Password').fill(PASSWORD);
	await page.getByRole('button', { name: 'Login' }).click();
	await expect(page).toHaveURL('/');
}
