import type { Page } from '@playwright/test';
import { expect, logIn, test } from './fixtures.ts';

const rows = (page: Page) => page.locator('tbody').getByRole('row');
const row = (page: Page, name: string) => rows(page).filter({ hasText: name });

test('a book can be created, edited and deleted', async ({ page, email, addBook }) => {
	await addBook('Push-ups', 'count');
	await logIn(page, email);
	await page.getByRole('link', { name: 'Books' }).first().click();
	await expect(rows(page)).toHaveCount(1);

	await page.getByPlaceholder('Book name...').fill('Groceries');
	await page.locator('#color').fill('#22aa88');
	await page.locator('#log_types').selectOption('money');
	await page.getByRole('button', { name: 'Create' }).click();
	await expect(rows(page)).toHaveCount(2);
	await expect(row(page, 'Groceries').getByText('m', { exact: true })).toBeVisible();

	await row(page, 'Groceries').getByRole('button', { name: 'Edit' }).click();
	await expect(page.getByPlaceholder('Book name...')).toHaveValue('Groceries');
	await page.getByPlaceholder('Book name...').fill('Meditated');
	await page.locator('#log_types').selectOption('toggle');
	await page.getByRole('button', { name: 'Update' }).click();
	await expect(row(page, 'Meditated').getByText('t', { exact: true })).toBeVisible();
	await expect(row(page, 'Groceries')).toHaveCount(0);
	await expect(rows(page)).toHaveCount(2);

	page.once('dialog', (dialog) => dialog.accept());
	await row(page, 'Meditated').getByRole('button', { name: 'Delete' }).click();
	await expect(row(page, 'Meditated')).toHaveCount(0);
	await expect(rows(page)).toHaveCount(1);
	await expect(row(page, 'Push-ups')).toBeVisible();
});
