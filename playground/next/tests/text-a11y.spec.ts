import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

type Page = import('@playwright/test').Page;
// Le lien vide est une erreur voulue, qui doit avertir en console (link.spec.ts).
const audit = async (page: Page) => (await new AxeBuilder({ page }).exclude('[data-testid="link-empty"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations;

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/texte');
      await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
      // Certains composants font une transition de couleur : l'audit attend les couleurs finales.
      await page.waitForTimeout(1000);
    });

    test('links, headings, paragraphs, closed and disabled blocks and dividers', async ({ page }) => {
      expect(await audit(page)).toEqual([]);
    });

    test('a focused link and an open block', async ({ page }) => {
      await page.getByTestId('collapsible').getByRole('button').click();
      await page.getByTestId('link-external').focus();
      await page.waitForTimeout(400);
      expect(await audit(page)).toEqual([]);
    });
  });
}
