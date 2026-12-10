import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

type Page = import('@playwright/test').Page;
const audit = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations;

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/donnees');
      await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
      // Certains composants font une transition de couleur : l'audit attend les couleurs finales.
      await page.waitForTimeout(1000);
    });

    test('cards (ready, loading, error), lists, trees and timelines at rest', async ({ page }) => {
      expect(await audit(page)).toEqual([]);
    });

    test('a narrow list, a focused tree node and a partly checked branch', async ({ page }) => {
      await page.getByTestId('descriptions-toggle').click();
      await page.getByTestId('tree').getByRole('treeitem', { name: 'Ordinateurs' }).focus();
      await page.getByTestId('tree-multiple').getByRole('treeitem', { name: 'Portables' }).click();
      await expect(page.getByTestId('tree-multiple').getByRole('treeitem', { name: 'Informatique' })).toHaveAttribute('aria-checked', 'mixed');
      await page.waitForTimeout(400);
      expect(await audit(page)).toEqual([]);
    });
  });
}
