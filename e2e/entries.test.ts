import type { Page } from '@playwright/test';
import { expect, logIn, test } from './fixtures.ts';

const YESTERDAY = '14-03-2026';
const TODAY = '15-03-2026';

const valueInput = (page: Page) => page.getByRole('spinbutton');
const selectBook = (page: Page, name: string) => page.getByRole('combobox').selectOption(name);
/** The dot of a day in the activity overview. It is loaded again after an entry is saved. */
const activityDay = (page: Page, label: string) => page.getByRole('button', { name: label });

test.beforeEach(async ({ page }) => {
	await page.clock.setFixedTime(new Date('2026-03-15T12:00:00+01:00'));
});

test('changing the book shows the value of the new book', async ({ page, email, addBook }) => {
	await addBook('Push-ups', 'count', { [TODAY]: 3 });
	await addBook('Coffees', 'count', { [TODAY]: 7 });
	await logIn(page, email);

	await selectBook(page, 'Push-ups');
	await expect(valueInput(page)).toHaveValue('3');
	await expect(activityDay(page, '15/03/2026 (3)')).toBeVisible();

	await selectBook(page, 'Coffees');
	await expect(valueInput(page)).toHaveValue('7');
	await expect(activityDay(page, '15/03/2026 (7)')).toBeVisible();
	await expect(activityDay(page, '15/03/2026 (3)')).toBeHidden();
});

test('changing the day shows the value of the new day', async ({ page, email, addBook }) => {
	await addBook('Push-ups', 'count', { [YESTERDAY]: 5, [TODAY]: 3 });
	await logIn(page, email);
	await selectBook(page, 'Push-ups');
	await expect(page.getByText('Sunday, 15/03/2026')).toBeVisible();
	await expect(valueInput(page)).toHaveValue('3');

	await page.getByRole('button', { name: '<' }).click();
	await expect(page.getByText('Saturday, 14/03/2026')).toBeVisible();
	await expect(valueInput(page)).toHaveValue('5');

	await page.getByRole('button', { name: '>' }).click();
	await expect(page.getByText('Sunday, 15/03/2026')).toBeVisible();
	await expect(valueInput(page)).toHaveValue('3');
});

test('a count is still there after a reload', async ({ page, email, addBook }) => {
	await addBook('Push-ups', 'count', { [TODAY]: 3 });
	await logIn(page, email);
	await selectBook(page, 'Push-ups');
	await expect(valueInput(page)).toHaveValue('3');

	await page.getByRole('button', { name: '+1' }).click();
	await expect(activityDay(page, '15/03/2026 (4)')).toBeVisible();

	await page.reload();
	await expect(valueInput(page)).toHaveValue('4');
});

test('a toggle that is switched on is still on after a reload', async ({
	page,
	email,
	addBook
}) => {
	await addBook('Meditated', 'toggle');
	await logIn(page, email);
	await selectBook(page, 'Meditated');

	await page.getByRole('button', { name: 'No', exact: true }).click();
	await expect(activityDay(page, '15/03/2026 (true)')).toBeVisible();

	await page.reload();
	await expect(page.getByRole('button', { name: 'Yes', exact: true })).toBeVisible();
});

test('a whole money amount is still there after a reload', async ({ page, email, addBook }) => {
	await addBook('Groceries', 'money');
	await logIn(page, email);
	await selectBook(page, 'Groceries');

	await valueInput(page).fill('25');
	await valueInput(page).blur();
	await expect(activityDay(page, '15/03/2026 (25)')).toBeVisible();

	await page.reload();
	await expect(valueInput(page)).toHaveValue('25');
});
