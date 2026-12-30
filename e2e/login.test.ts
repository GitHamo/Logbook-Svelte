import { expect, logIn, test } from './fixtures.ts';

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
