import { expect, test, type Page } from './fixtures';

const toasts = (page: Page) => page.locator('cr-toaster cr-alert');
const reason = (page: Page, index: number) => page.evaluate((index) => Promise.race([window.toasts[index].closed, 'open']), index);

test.beforeEach(async ({ page }) => {
  await page.goto('/notifications');
});

test('the code closes a shown notification, which leaves like a dismissed one, with the reason "code"', async ({ page }) => {
  await page.getByTestId('toast-sending').click();
  await expect(toasts(page)).toHaveText([/Envoi en cours/]);
  await page.getByTestId('toast-close').click();
  await expect(toasts(page)).toHaveCount(0);
  expect(await reason(page, 0)).toBe('code');
});

test('closing twice, then dismissing, gives a single reason', async ({ page }) => {
  await page.getByTestId('toast-sending').click();
  await expect(toasts(page)).toHaveCount(1);
  await page.evaluate(() => (window.toasts[0].close(), window.toasts[0].close()));
  await expect(toasts(page)).toHaveCount(0);
  expect(await reason(page, 0)).toBe('code');
});

test('a waiting notification closed by the code never shows', async ({ page }) => {
  await page.getByTestId('toast-five').click();
  await expect(toasts(page)).toHaveCount(3);
  expect(await page.evaluate(() => (window.toasts[4].close(), window.toasts[4].closed))).toBe('code');
  await page.evaluate(() => [0, 1, 2].forEach((index) => window.toasts[index].close()));
  await expect(toasts(page)).toHaveText([/Notification 4/]);
  await page.evaluate(() => window.toasts[3].close());
  await expect(toasts(page)).toHaveCount(0);
});

test('the reason is "timeout" at the end of the duration, "dismiss" with the Close button', async ({ page }) => {
  await page.evaluate(() => (window.cristalToast({ message: 'Bref', duration: 300 }), window.cristalToast({ message: 'Long', duration: 0 })));
  expect(await page.evaluate(() => window.toasts[0].closed)).toBe('timeout');
  await toasts(page).filter({ hasText: 'Long' }).getByRole('button', { name: 'Fermer' }).click();
  expect(await page.evaluate(() => window.toasts[1].closed)).toBe('dismiss');
});
