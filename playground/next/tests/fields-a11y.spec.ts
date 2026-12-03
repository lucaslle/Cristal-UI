import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';
import { fields, setAttr } from './fields';

// Sans animation, axe mesure les couleurs finales (certains champs font une transition de couleur).
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/champs');
});

const states: Record<string, [string, string][]> = {
  normal: [],
  hint: [['hint', 'Aide de test']],
  error: [['error', 'Refusé par le serveur']],
  required: [['required', '']],
  readonly: [['readonly', '']],
  disabled: [['disabled', '']],
};

const audit = (page: Page) =>
  new AxeBuilder({ page }).include('[data-testid="fields-form"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

for (const theme of ['light', 'dark']) {
  for (const [state, attributes] of Object.entries(states)) {
    test(`no axe violation on the 16 fields, ${state} state, ${theme} theme`, async ({ page }) => {
      if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
      for (const { tag } of fields) for (const [name, value] of attributes) await setAttr(page, tag, name, value);
      // Les transitions de couleur du changement de thème doivent être terminées avant de mesurer les contrastes.
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
      expect((await audit(page)).violations).toEqual([]);
    });
  }
}
