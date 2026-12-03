import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from './fixtures';

const form = (page: Page) => page.getByTestId('generic-form');
const field = (page: Page, id: string) => page.getByTestId(id);
const color = (page: Page) => field(page, 'color-field').locator('input');
const terms = (page: Page) => field(page, 'terms-field').locator('input');
const thirdParty = (page: Page) => field(page, 'third-party-field').getByRole('textbox');
const set = (locator: Locator, name: string, value: unknown) => locator.evaluate((el, [name, value]) => ((el as any)[name as string] = value), [name, value] as const);
const frame = (page: Page) => page.evaluate(() => new Promise(requestAnimationFrame));

test.beforeEach(async ({ page }) => {
  await page.goto('/formulaire-generique');
});

test('a wrapped native control is named by the label and described by the hint', async ({ page }) => {
  await expect(color(page)).toHaveAccessibleName('Couleur principale');
  await expect(color(page)).toHaveAccessibleDescription('Utilisée sur la fiche produit.');
});

test('an error set by code makes the control invalid, described first, and blocks the form; removing it restores it', async ({ page }) => {
  await set(field(page, 'color-field'), 'error', 'Couleur refusée par le serveur.');
  await expect(color(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(color(page)).toHaveAccessibleDescription(/^Couleur refusée par le serveur\./);
  expect(await color(page).evaluate((el) => (el as HTMLInputElement).checkValidity())).toBe(false);
  await set(field(page, 'color-field'), 'error', '');
  await expect(color(page)).not.toHaveAttribute('aria-invalid');
  expect(await color(page).evaluate((el) => (el as HTMLInputElement).checkValidity())).toBe(true);
});

test('a required native checkbox left empty shows the Cristal message on submit, and blocks it', async ({ page }) => {
  await expect(terms(page)).toHaveAccessibleDescription('');
  await form(page).getByRole('button', { name: 'Créer le compte' }).click();
  await expect(terms(page)).toHaveAccessibleDescription('Cochez cette case pour continuer.');
  await expect(page.getByTestId('sent')).toHaveText('0');
  await terms(page).check();
  await expect(terms(page)).toHaveAccessibleDescription('');
});

test('a click on the label focuses the control', async ({ page }) => {
  await field(page, 'color-field').locator('.label').click();
  await expect(color(page)).toBeFocused();
});

test('a third-party control gets the name, the description and the announced states', async ({ page }) => {
  const host = field(page, 'third-party-field');
  await expect(thirdParty(page)).toHaveAccessibleName('Description');
  await expect(thirdParty(page)).toHaveAccessibleDescription('Texte affiché sous le produit.');
  await set(host, 'required', true);
  await set(host, 'error', 'La description est obligatoire.');
  await expect(thirdParty(page)).toHaveAttribute('aria-required', 'true');
  await expect(thirdParty(page)).toHaveAttribute('aria-invalid', 'true');
  await set(host, 'disabled', true);
  await expect(thirdParty(page)).toHaveAttribute('aria-disabled', 'true');
});

/** Styles calculés d'un texte : celui que la personne voit, projeté ou non. */
const styles = (locator: Locator) =>
  locator.evaluate((el) => {
    const style = getComputedStyle(el);
    return [style.fontSize, style.fontWeight, style.color, style.lineHeight].join(' ');
  });

for (const theme of ['light', 'dark']) {
  test(`label, hint and error look exactly like those of a Cristal field, ${theme} theme`, async ({ page }) => {
    if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    const input = form(page).locator('cr-input[name="name"]');
    await set(input, 'hint', 'Aide');
    await set(input, 'error', 'Erreur');
    await set(field(page, 'color-field'), 'error', 'Erreur');
    await frame(page);
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
    const inner = (selector: string) => input.locator(selector).first();
    expect(await styles(field(page, 'color-field').locator('.label'))).toBe(await styles(inner('label.label')));
    expect(await styles(field(page, 'color-field').locator('.hint'))).toBe(await styles(inner('.hint')));
    expect(await styles(field(page, 'color-field').locator('.error'))).toBe(await styles(inner('.error')));
  });
}

test('the shared label part styles the generic field like the other fields', async ({ page }) => {
  await page.addStyleTag({ content: 'cr-field::part(label) { color: rgb(200, 0, 0); }' });
  expect(await field(page, 'color-field').locator('.label').evaluate((el) => getComputedStyle(el).color)).toBe('rgb(200, 0, 0)');
});

test('a React render that changes the hint keeps one set of texts and the links', async ({ page }) => {
  await page.getByTestId('hint').click();
  await expect(color(page)).toHaveAccessibleDescription('Couleur du bandeau et des boutons.');
  // Les textes référencés sont hors du contenu que React hydrate : un jeu par champ, jamais doublé.
  await expect(page.locator('body > [data-cr-field]')).toHaveCount(3);
});

const states: Record<string, [string, unknown][]> = {
  normal: [],
  hint: [['hint', 'Aide de test']],
  error: [['error', 'Refusé par le serveur']],
  required: [['required', true]],
  disabled: [['disabled', true]],
};
for (const theme of ['light', 'dark']) {
  for (const [state, settings] of Object.entries(states)) {
    test(`no axe violation on the generic fields, ${state} state, ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
      for (const id of ['color-field', 'terms-field', 'third-party-field']) for (const [name, value] of settings) await set(field(page, id), name, value);
      await frame(page);
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
      const results = await new AxeBuilder({ page }).include('cr-field').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test('the generic form hydrates without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/formulaire-generique');
  await expect(page.getByRole('textbox', { name: 'Description' })).toBeVisible();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
