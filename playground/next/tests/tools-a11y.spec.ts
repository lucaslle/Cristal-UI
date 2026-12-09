import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

type Page = import('@playwright/test').Page;
const audit = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations;

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/outils');
      await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
      // Certains composants font une transition de couleur : l'audit attend les couleurs finales.
      await page.waitForTimeout(1000);
    });

    test('horizontal and vertical toolbars, closed context menus', async ({ page }) => {
      expect(await audit(page)).toEqual([]);
    });

    test('a focused control in a toolbar', async ({ page }) => {
      await page.getByTestId('toolbar').getByRole('button', { name: 'Gras' }).focus();
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(400);
      expect(await audit(page)).toEqual([]);
    });

    test('an open context menu', async ({ page }) => {
      await page.getByTestId('ligne 2').click({ button: 'right' });
      await expect(page.getByRole('menu', { name: 'Actions de la commande' })).toBeVisible();
      await page.waitForTimeout(400);
      expect(await audit(page)).toEqual([]);
    });
  });
}
