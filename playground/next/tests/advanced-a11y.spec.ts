import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';

/** Spec 017, SC-001 : aucune violation axe sur les composants avancés, dans les deux thèmes et les deux langues. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Seuls les composants de la page sont audités, chacun limité à son hôte.
const HOSTS = ['cr-carousel', 'cr-panel-group', 'cr-color-picker', 'cr-rich-text'];

const audit = async (page: Page) => {
  const violations: string[] = [];
  for (const host of HOSTS) {
    const results = await new AxeBuilder({ page }).withTags(TAGS).include(host).analyze();
    violations.push(...results.violations.map((violation) => `${host} ${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`));
  }
  return violations;
};

for (const theme of ['light', 'dark']) {
  test(`no axe violation on the advanced components, ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/avances');
    await page.evaluate((value) => (document.documentElement.dataset.theme = value), theme);
    expect(await audit(page)).toEqual([]);
    // Le panneau de couleur ouvert : zone de nuances, teintes et palette.
    await page.getByTestId('color').getByRole('button', { name: /^Choisir une couleur/ }).click();
    expect(await audit(page)).toEqual([]);
    // Le formulaire du lien ouvert, avec une adresse refusée (le panneau de couleur fermé d'abord).
    await page.keyboard.press('Escape');
    await page.getByTestId('rich').getByRole('button', { name: 'Lien', exact: true }).click();
    await page.getByTestId('rich').getByRole('textbox', { name: 'Adresse du lien' }).fill('javascript:x');
    await page.keyboard.press('Enter');
    expect(await audit(page)).toEqual([]);
  });
}
