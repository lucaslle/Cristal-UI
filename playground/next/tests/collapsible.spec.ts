import { expect, test } from './fixtures';
import { firstRender, watchFirstRender } from './first-render';

const header = (page: import('@playwright/test').Page, testId: string) => page.getByTestId(testId).locator('[part="header"]');

test('a heading of level 3 whose button opens and closes the block', async ({ page }) => {
  await page.goto('/texte');
  const block = page.getByTestId('collapsible');
  await expect(block.getByRole('heading', { level: 3, name: 'Options avancées' })).toBeVisible();
  const button = header(page, 'collapsible');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(block.getByRole('button', { name: 'Exporter' })).toBeHidden();
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(block.getByRole('button', { name: 'Exporter' })).toBeVisible();
  await expect(page.getByTestId('toggle')).toHaveText('collapsible: true');
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByTestId('toggle')).toHaveText('collapsible: false');
  await button.press('Space');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
});

test('the content of a closed block is out of the tab order', async ({ page }) => {
  await page.goto('/texte');
  await header(page, 'collapsible').focus();
  await page.keyboard.press('Tab');
  await expect(header(page, 'collapsible-open')).toBeFocused();
});

test('an open block is open from its first render, without motion', async ({ page }) => {
  await watchFirstRender(page);
  await page.goto('/texte');
  expect((await firstRender(page, 'collapsible-open')).open).toBe(true);
  await expect(header(page, 'collapsible-open')).toHaveAttribute('aria-expanded', 'true');
  expect(await page.getByTestId('collapsible-open').evaluate((el) => el.shadowRoot!.getAnimations().length)).toBe(0);
});

test('a disabled block does not open', async ({ page }) => {
  await page.goto('/texte');
  const button = header(page, 'collapsible-disabled');
  await expect(button).toBeDisabled();
  await button.click({ force: true });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('inside an accordion, the block stays on its own', async ({ page }) => {
  await page.goto('/texte');
  await header(page, 'collapsible-in-accordion').click();
  await expect(header(page, 'collapsible-in-accordion')).toHaveAttribute('aria-expanded', 'true');
  await expect(header(page, 'accordion-item')).toHaveAttribute('aria-expanded', 'true');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('opens without animation', async ({ page }) => {
    await page.goto('/texte');
    await header(page, 'collapsible').click();
    expect(await page.getByTestId('collapsible').evaluate((el) => el.shadowRoot!.getAnimations().length)).toBe(0);
    await expect(page.getByTestId('collapsible').getByRole('button', { name: 'Exporter' })).toBeVisible();
  });
});
