import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from './fixtures';

const group = (page: Page, id: string) => page.getByTestId(id);
const set = (locator: Locator, name: string, value: unknown) => locator.evaluate((el, [name, value]) => ((el as any)[name as string] = value), [name, value] as const);
const entries = (page: Page) => page.getByTestId('generic-form').evaluate((el) => [...new FormData(el as HTMLFormElement).keys()]);

test.beforeEach(async ({ page }) => {
  await page.goto('/formulaire-generique');
});

test('the group is named by its title, described by its hint, and marks itself required', async ({ page }) => {
  const birth = page.getByRole('group', { name: 'Date de naissance' });
  await expect(birth).toHaveAccessibleDescription('Jour, mois, année.');
  await expect(group(page, 'birth-group').getByRole('textbox')).toHaveCount(3);
  await set(group(page, 'birth-group'), 'required', true);
  await expect(page.getByRole('group', { name: 'Date de naissance (obligatoire)', exact: true })).toBeVisible();
  await expect(group(page, 'birth-group').locator('.required')).toBeVisible();
});

test('a shared error shows under the title and is added to the description', async ({ page }) => {
  await set(group(page, 'birth-group'), 'error', 'La date de naissance est incomplète.');
  const birth = page.getByRole('group', { name: 'Date de naissance' });
  await expect(birth).toHaveAccessibleDescription('La date de naissance est incomplète. Jour, mois, année.');
  await expect(group(page, 'birth-group').locator('.error')).toHaveText('La date de naissance est incomplète.');
});

test('a disabled group disables Cristal and native fields, which are not sent, and gives them back', async ({ page }) => {
  const city = group(page, 'address-group').locator('cr-input').getByRole('textbox');
  const street = group(page, 'address-group').locator('input[name="street"]');
  expect(await entries(page)).toContain('street');
  await page.getByTestId('address-toggle').click();
  await expect(city).toBeDisabled();
  await expect(street).toBeDisabled();
  expect(await entries(page)).not.toContain('street');
  expect(await entries(page)).not.toContain('city');
  // Un champ ajouté pendant que le groupe est désactivé l'est aussi.
  await group(page, 'address-group').evaluate((el) => el.append(Object.assign(document.createElement('input'), { name: 'zip', ariaLabel: 'Code postal' })));
  await expect(group(page, 'address-group').locator('input[name="zip"]')).toBeDisabled();
  await page.getByTestId('address-toggle').click();
  await expect(city).toBeEnabled();
  await expect(street).toBeEnabled();
});

test('a field disabled by the page stays disabled when the group is enabled again', async ({ page }) => {
  const street = group(page, 'address-group').locator('input[name="street"]');
  await street.evaluate((el) => ((el as HTMLInputElement).disabled = true));
  await page.getByTestId('address-toggle').click();
  await page.getByTestId('address-toggle').click();
  await expect(street).toBeDisabled();
});

test('a group error is listed in the summary, and its link leads to the first field of the group', async ({ page }) => {
  await set(group(page, 'birth-group'), 'error', 'La date de naissance est incomplète.');
  await page.getByTestId('generic-form').getByRole('button', { name: 'Créer le compte' }).click();
  const link = page.locator('cr-error-summary').getByRole('link', { name: /^Date de naissance/ });
  await expect(link).toHaveText('Date de naissance : La date de naissance est incomplète.');
  await link.click();
  await expect(group(page, 'birth-group').locator('cr-input').first()).toBeFocused();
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
    test(`no axe violation on the field groups, ${state} state, ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
      for (const [name, value] of settings) await set(group(page, 'birth-group'), name, value);
      await page.evaluate(() => new Promise(requestAnimationFrame));
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
      const results = await new AxeBuilder({ page }).include('cr-fieldset').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}
