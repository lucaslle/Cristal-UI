import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';

const form = (page: Page) => page.getByTestId('generic-form');
const summary = (page: Page) => form(page).locator('cr-error-summary');
const links = (page: Page) => summary(page).getByRole('link');
const submit = (page: Page) => form(page).getByRole('button', { name: 'Créer le compte' }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('/formulaire-generique');
});

test('a refused submission shows the summary, focused, with the count and one link per error in form order', async ({ page }) => {
  await expect(summary(page)).toBeHidden();
  await submit(page);
  const box = summary(page).getByRole('group', { name: 'Le formulaire contient 2 erreurs' });
  await expect(box).toBeVisible();
  await expect(box).toBeFocused();
  await expect(links(page)).toHaveText(['Nom : Ce champ est obligatoire.', "J'accepte les conditions : Cochez cette case pour continuer."]);
  await expect(form(page).locator('cr-input[name="name"]')).toContainText('');
  await expect(page.getByTestId('sent')).toHaveText('0');
});

test('a link takes the focus to its field, with the label on screen', async ({ page }) => {
  await submit(page);
  // Le récapitulatif prend le focus à l'image suivante : on attend qu'il l'ait, comme la personne qui le lit.
  await expect(summary(page).getByRole('group')).toBeFocused();
  await links(page).nth(1).focus();
  await page.keyboard.press('Enter');
  const terms = page.getByTestId('terms-field').locator('input');
  await expect(terms).toBeFocused();
  await expect(page.getByTestId('terms-field').locator('.label')).toBeInViewport();
});

test('the list only changes at the next submission, and disappears when the submission succeeds or on reset', async ({ page }) => {
  await submit(page);
  await expect(summary(page).getByRole('group')).toBeFocused();
  await expect(links(page)).toHaveCount(2);
  await form(page).locator('cr-input[name="name"]').getByRole('textbox').fill('Ada');
  await expect(links(page)).toHaveCount(2);
  await submit(page);
  await expect(links(page)).toHaveText(["J'accepte les conditions : Cochez cette case pour continuer."]);
  await page.getByTestId('terms-field').locator('input').check();
  await submit(page);
  await expect(page.getByTestId('sent')).toHaveText('1');
  await expect(summary(page)).toBeHidden();
  await submit(page);
  await form(page).getByRole('button', { name: 'Réinitialiser' }).click();
  await expect(summary(page)).toBeHidden();
});

test('errors returned by the server are shown with show(), with the focus on the summary', async ({ page }) => {
  await form(page).locator('cr-input[name="name"]').getByRole('textbox').fill('Ada');
  await page.getByTestId('terms-field').locator('input').check();
  await page.getByTestId('server').click();
  await expect(links(page)).toHaveText(['Nom : Ce nom est déjà pris.', 'Date de naissance : La date de naissance est incomplète.']);
  await expect(summary(page).getByRole('group')).toBeFocused();
});

test('a form without a summary keeps the focus on the first field in error', async ({ page }) => {
  const plain = page.getByTestId('plain-form');
  await plain.getByRole('button', { name: 'Envoyer' }).click();
  await expect(plain.locator('cr-input[name="first"]')).toBeFocused();
});

test('in English, the title says how many errors there are', async ({ page }) => {
  await page.evaluate(() => (document.documentElement.lang = 'en'));
  await submit(page);
  await expect(summary(page).getByRole('heading')).toHaveText('There are 2 errors in the form');
});

for (const theme of ['light', 'dark']) {
  test(`a shown summary has no axe violation, ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    await submit(page);
    await expect(links(page)).toHaveCount(2);
    const results = await new AxeBuilder({ page }).include('cr-error-summary').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}
