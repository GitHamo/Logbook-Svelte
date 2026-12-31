import { expect, logIn, test } from './fixtures.ts';
import { APP_URL } from './settings.ts';

test('the home page leads to the login page without a login', async ({ page }) => {
	await page.goto('/');

	await expect(page).toHaveURL('/login');
	await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test('logging in through the form leads to the home page', async ({ page, email, addBook }) => {
	await addBook('Push-ups', 'count');

	await logIn(page, email);

	await expect(page).toHaveTitle('Dashboard - Logbook');
	await expect(page.getByRole('combobox').getByRole('option')).toHaveText([
		'Select a book',
		'Push-ups'
	]);
});

test('the API routes answer 401 without a login, and the pages still redirect', async ({
	page,
	request
}) => {
	for (const method of ['GET', 'POST', 'DELETE'] as const) {
		const response = await request.fetch('/api/books', {
			method,
			maxRedirects: 0,
			// SvelteKit refuses a POST or DELETE from another origin before the hook runs
			headers: { Origin: APP_URL }
		});
		expect(response.status(), method).toBe(401);
		expect(response.headers()['location'], method).toBeUndefined();
	}

	await page.goto('/books');
	await expect(page).toHaveURL('/login');
	await page.goto('/login');
	await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test('a save without a login leads to the login page and logs the user out', async ({
	page,
	context,
	email,
	addBook
}) => {
	await addBook('Push-ups', 'count');
	await logIn(page, email);
	await page.getByRole('combobox').selectOption('Push-ups');
	await expect(page.getByRole('spinbutton')).toHaveValue('0');
	await page.evaluate(() => {
		localStorage.setItem('auth_token', 'x');
		localStorage.setItem('current_user', '{}');
	});

	// Wait until loading has finished, so that +1 is the first request to get the 401
	const plusOne = page.getByRole('button', { name: '+1' });
	await expect(plusOne).toBeEnabled();
	await page.waitForLoadState('networkidle');

	await context.clearCookies({ name: 'auth_token' });
	await plusOne.click();

	await expect(page).toHaveURL('/login');
	const stored = await page.evaluate(() => [
		localStorage.getItem('auth_token'),
		localStorage.getItem('current_user')
	]);
	expect(stored).toEqual([null, null]);
});
