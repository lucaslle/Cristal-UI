import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';

const toast = (page: Page) => page.locator('cr-toaster cr-alert', { hasText: 'Adresse supprimée' });
const reasons = (page: Page) => page.evaluate(() => Promise.all(window.toasts.map((handle) => Promise.race([handle.closed, 'open']))));

test.beforeEach(async ({ page }) => {
  await page.goto('/notifications');
  await page.getByTestId('toast-action').click();
  await expect(toast(page)).toBeVisible();
});

test('the action is reached with the keyboard after the page, runs once, then closes the notification', async ({ page }) => {
  await page.getByTestId('modal-open').focus();
  await page.keyboard.press('Tab');
  await expect(toast(page).locator('cr-button', { hasText: 'Annuler' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('undone')).toHaveText('1');
  await expect(toast(page)).toHaveCount(0);
  expect(await reasons(page)).toEqual(['action']);
});

test('a notification with an action stays until it is closed', async ({ page }) => {
  const bar = await toast(page).evaluate((el) => !!el.shadowRoot!.querySelector('.bar'));
  expect(bar).toBe(false);
  expect(await reasons(page)).toEqual(['open']);
});

test('the announcement says that an action is available', async ({ page }) => {
  await expect(toast(page).getByRole('status')).toContainText('Action disponible : Annuler');
});

for (const theme of ['light', 'dark']) {
  test(`a notification with an action has no axe violation, ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
    const results = await new AxeBuilder({ page }).include('cr-toaster').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}
