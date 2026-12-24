import AxeBuilder from '@axe-core/playwright';
import { expect, motionDone, test, type Page } from './fixtures';
import { open, type Theme } from './visual/capture';

/** Spec 010, SC-004 : la lecture de droite à gauche n'ajoute aucune violation axe, dans les deux thèmes. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const audit = async (page: Page, only?: string) => {
  const builder = new AxeBuilder({ page }).withTags(TAGS);
  const results = await (only ? builder.include(only) : builder).analyze();
  return results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
};

for (const theme of ['light', 'dark'] as Theme[]) {
  test(`no axe violation on the right-to-left captures, ${theme} theme`, async ({ page }) => {
    await open(page, theme, 'rtl');
    await motionDone(page);
    expect(await audit(page)).toEqual([]);
  });
}

test('no axe violation with a list, a menu and a calendar open right to left', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  // Seul le composant ouvert est audité : le reste de la page d'accueil n'est pas l'objet de ce test.
  for (const [host, act] of [
    ['cr-select', () => page.getByRole('combobox', { name: 'Pays' }).click()],
    ['cr-menu', () => page.getByRole('button', { name: 'fade', exact: true }).click()],
    ['cr-date-picker[name="delivery"]', () => page.locator('cr-date-picker[name="delivery"]').getByRole('button', { name: /date/ }).click()],
  ] as const) {
    await act();
    expect(await audit(page, host), host).toEqual([]);
    await page.keyboard.press('Escape');
  }
});
