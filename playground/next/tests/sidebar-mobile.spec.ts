import { expect, test } from './fixtures';
import { firstRender, watchFirstRender } from './first-render';

test.use({ viewport: { width: 375, height: 740 } });

const menu = (page: import('./fixtures').Page) => page.getByRole('banner').getByRole('button', { name: 'Menu' });

test('the sidebar takes no room from its first render', async ({ page }) => {
  await watchFirstRender(page);
  await page.goto('/cadre');
  expect(await firstRender(page, 'sidebar')).toMatchObject({ width: 0 });
});

test('the sidebar takes no room, and a named Menu button opens it as a modal panel', async ({ page }) => {
  await page.goto('/cadre');
  expect(await page.getByTestId('sidebar').evaluate((el) => el.getBoundingClientRect().width)).toBe(0);
  await expect(page.getByRole('link', { name: 'Tableau de bord' })).toBeHidden();
  await expect(menu(page)).toHaveAttribute('aria-expanded', 'false');
  await menu(page).click();
  await expect(menu(page)).toHaveAttribute('aria-expanded', 'true');
  const dashboard = page.getByRole('link', { name: 'Tableau de bord' });
  await expect(dashboard).toBeVisible();
  expect(await page.getByTestId('sidebar').evaluate((el) => el.shadowRoot!.querySelector('dialog')!.matches(':modal'))).toBe(true);
});

test('focus stays in the panel, and Escape closes it and gives focus back to Menu', async ({ page }) => {
  await page.goto('/cadre');
  await menu(page).click();
  await expect(page.getByRole('link', { name: 'Tableau de bord' })).toBeVisible();
  // Page inerte : la tabulation reste dans le panneau, ou sort vers le navigateur (dialog natif, comme cr-drawer), jamais dans la page.
  for (let step = 0; step < 12; step++) {
    await page.keyboard.press('Tab');
    const where = await page.evaluate(() => (document.activeElement === document.body ? 'navigateur' : document.activeElement?.closest('cr-sidebar') ? 'panneau' : document.activeElement?.localName));
    expect(['panneau', 'navigateur'], `Tab ${step + 1}`).toContain(where);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: 'Tableau de bord' })).toBeHidden();
  await expect(menu(page)).toBeFocused();
  await expect(menu(page)).toHaveAttribute('aria-expanded', 'false');
});

test('choosing a section closes the panel and shows the page', async ({ page }) => {
  await page.goto('/cadre');
  await menu(page).click();
  await page.getByRole('link', { name: 'Catalogue' }).click();
  await expect(page).toHaveURL(/page=catalogue/);
  await expect(page.getByRole('link', { name: 'Catalogue' })).toBeHidden();
  await expect(menu(page)).toHaveAttribute('aria-expanded', 'false');
});

test('turning the screen wider closes the panel; the sidebar is back and the page is usable', async ({ page }) => {
  await page.goto('/cadre');
  await menu(page).click();
  await page.setViewportSize({ width: 1024, height: 740 });
  await expect(page.getByRole('link', { name: 'Tableau de bord' })).toBeVisible();
  await expect.poll(() => page.getByTestId('sidebar').evaluate((el) => el.shadowRoot!.querySelector('dialog')!.matches(':modal'))).toBe(false);
  await expect.poll(() => page.getByTestId('sidebar').evaluate((el) => el.getBoundingClientRect().width)).toBe(240);
  await expect(menu(page)).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden');
  await page.getByRole('link', { name: 'Voir le tableau' }).click();
  await expect(page).toHaveURL(/#commandes/);
});

test('375 px: no horizontal scrolling, and every section is reachable', async ({ page }) => {
  await page.goto('/cadre');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await menu(page).click();
  await page.getByRole('button', { name: 'Commandes' }).click();
  for (const name of ['Tableau de bord', 'En cours', 'Expédiées', 'Retours', 'Catalogue', 'Clients', 'Réglages']) {
    await expect(page.getByRole('link', { name })).toBeVisible();
  }
});
