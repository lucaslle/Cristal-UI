import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';

const dialog = (page: Page) => page.getByRole('alertdialog');
const answers = (page: Page) => page.evaluate(() => window.answers ?? []);
const askFrom = async (page: Page) => {
  await page.getByTestId('ask').focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  await page.goto('/notifications');
});

test('the confirmation is an alert dialog named by the question, described by the explanation, with focus on Cancel', async ({ page }) => {
  await askFrom(page);
  await expect(dialog(page)).toHaveAccessibleName('Vider le panier ?');
  await expect(dialog(page)).toHaveAccessibleDescription('Les 3 articles seront retirés.');
  await expect(page.locator('body > cr-dialog').getByRole('button', { name: 'Vider' })).toBeVisible();
  await expect(page.locator('body > cr-dialog > cr-button', { hasText: 'Annuler' })).toBeFocused();
});

test('confirming answers yes and gives focus back', async ({ page }) => {
  await askFrom(page);
  await page.locator('body > cr-dialog > cr-button', { hasText: 'Vider' }).click();
  await expect(page.getByTestId('answer')).toHaveText('oui');
  await expect(page.locator('body > cr-dialog')).toHaveCount(0);
  await expect(page.getByTestId('ask')).toBeFocused();
});

const refusals: [string, (page: Page) => Promise<unknown>][] = [
  ['Cancel', (page) => page.keyboard.press('Enter')],
  ['Escape', (page) => page.keyboard.press('Escape')],
  ['a click beside the dialog', (page) => page.mouse.click(5, 5)],
];
for (const [name, refuse] of refusals) {
  test(`${name} answers no and gives focus back`, async ({ page }) => {
    await askFrom(page);
    await refuse(page);
    await expect(page.getByTestId('answer')).toHaveText('non');
    expect(await answers(page)).toEqual([false]);
    await expect(page.getByTestId('ask')).toBeFocused();
  });
}

test('without labels, the buttons say Confirm and Cancel in the language of the page', async ({ page }) => {
  await page.evaluate(() => (document.documentElement.lang = 'en'));
  // Sans attendre la réponse : la promesse ne se résout qu'à la fermeture.
  await page.evaluate(() => void window.cristalAsk({ question: 'Empty the cart?' }));
  // Le texte des boutons est projeté par un slot : on lit leur nom accessible.
  for (const name of ['Close', 'Cancel', 'Confirm']) await expect(page.locator('body > cr-dialog').getByRole('button', { name, exact: true })).toBeVisible();
});

test('a second request waits for the answer to the first', async ({ page }) => {
  await page.evaluate(() => {
    const ask = (window as any).cristalAsk;
    (window as any).pending = [ask({ question: 'Première ?' }), ask({ question: 'Seconde ?' })];
  });
  await expect(dialog(page)).toHaveCount(1);
  await expect(dialog(page)).toHaveAccessibleName('Première ?');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveAccessibleName('Seconde ?');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
});

test('when the element that had focus is gone, focus goes to the main content', async ({ page }) => {
  await askFrom(page);
  await page.evaluate(() => document.querySelector('[data-testid="ask"]')!.remove());
  await page.keyboard.press('Escape');
  await expect(page.locator('main')).toBeFocused();
});

for (const theme of ['light', 'dark']) {
  test(`an open confirmation has no axe violation, ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    await askFrom(page);
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
    const results = await new AxeBuilder({ page }).include('cr-dialog').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}
