import { expect, test } from './fixtures';

const box = (page: import('@playwright/test').Page, testId: string) => page.getByTestId(testId).evaluate((el) => {
  const { width, height } = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  return { width, height, top: style.marginTop, bottom: style.marginBottom, font: parseFloat(style.fontSize) };
});

test.beforeEach(async ({ page }) => {
  await page.goto('/texte');
});

test('dividers are announced, with their orientation', async ({ page }) => {
  await expect(page.getByTestId('divider')).toHaveRole('separator');
  await expect(page.getByTestId('divider-vertical')).toHaveAttribute('aria-orientation', 'vertical');
});

test('a horizontal divider spans the card with 16 px around it', async ({ page }) => {
  const divider = await box(page, 'divider');
  const content = await page.getByTestId('divider').evaluate((el) => el.previousElementSibling!.getBoundingClientRect().width);
  expect(divider.width).toBeCloseTo(content, 0);
  expect([divider.top, divider.bottom]).toEqual(['16px', '16px']);
});

test('a vertical divider takes the height of its row, at least one line of text', async ({ page }) => {
  const row = await page.getByTestId('toolbar').evaluate((el) => el.getBoundingClientRect().height);
  expect((await box(page, 'divider-vertical')).height).toBeCloseTo(row, 0);
  const alone = await box(page, 'divider-no-height');
  expect(alone.height).toBeGreaterThanOrEqual(alone.font);
});

test('Tab never stops on a divider', async ({ page }) => {
  await page.getByTestId('toolbar').getByRole('button', { name: 'Gras' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('toolbar').getByRole('button', { name: 'Lien' })).toBeFocused();
});
