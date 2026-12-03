import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';

const toasts = (page: Page) => page.locator('cr-toaster cr-alert');
const press = (page: Page, id: string) => page.getByTestId(id).click();
/** Durée de la barre du temps restant d'une notification ; vide si elle reste jusqu'à sa fermeture. */
const barDuration = (page: Page, text: string) =>
  toasts(page)
    .filter({ hasText: text })
    .evaluate((el) => (el.shadowRoot!.querySelector('.bar') as HTMLElement | null)?.style.animationDuration ?? '');

test.beforeEach(async ({ page }) => {
  await page.goto('/notifications');
});

test('one call shows a notification in a region created for it, announced without moving focus', async ({ page }) => {
  await expect(page.locator('cr-toaster')).toHaveCount(0);
  await page.getByTestId('toast-success').focus();
  await page.keyboard.press('Enter');
  const toast = toasts(page).filter({ hasText: 'Article ajouté au panier' });
  await expect(toast).toBeVisible();
  await expect(page.getByRole('region', { name: 'Notifications' })).toBeAttached();
  await expect(toast.getByRole('status')).toContainText('Succès : Article ajouté au panier');
  await expect(page.getByTestId('toast-success')).toBeFocused();
});

test('information closes after 5 s by default, an error stays until it is closed', async ({ page }) => {
  await press(page, 'toast-info');
  await press(page, 'toast-danger');
  await expect(toasts(page)).toHaveCount(2);
  await expect.poll(() => barDuration(page, 'Nouvelle version')).toBe('5000ms');
  expect(await barDuration(page, 'Paiement refusé')).toBe('');
  await expect(toasts(page).filter({ hasText: 'Paiement refusé' }).getByRole('alert')).toBeAttached();
});

test('five calls show three notifications, the newest at the bottom, and the others wait their turn', async ({ page }) => {
  await press(page, 'toast-five');
  await expect(toasts(page)).toHaveText([/Notification 1/, /Notification 2/, /Notification 3/]);
  await toasts(page).first().getByRole('button', { name: 'Fermer' }).click();
  await expect(toasts(page)).toHaveText([/Notification 2/, /Notification 3/, /Notification 4/]);
  const boxes = await toasts(page).evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
  expect(boxes).toEqual([...boxes].sort((a, b) => a - b));
});

test('a message is shown as text, never read as page content', async ({ page }) => {
  await press(page, 'toast-trap');
  await expect(toasts(page)).toContainText('<img src=x onerror="window.pwned=1">');
  await expect(page.locator('cr-toaster img')).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).pwned)).toBeUndefined();
});

test('a region already placed by the page receives the notification, next to its own alert', async ({ page }) => {
  await page.goto('/notifications/zone');
  await press(page, 'toast-success');
  await expect(page.locator('cr-toaster')).toHaveCount(1);
  await expect(page.getByTestId('page-toaster').locator('cr-alert')).toHaveText([/Bienvenue/, /Article ajouté au panier/]);
});

test('above an open modal, the notification is visible and read from the modal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // La zone existe déjà sous la page quand la modale s'ouvre : la notification doit la faire repasser au-dessus.
  await press(page, 'toast-sending');
  await expect(toasts(page)).toHaveCount(1);
  await press(page, 'modal-open');
  await page.getByTestId('toast-in-modal').click();
  const heading = toasts(page).getByText('Commande enregistrée');
  await expect(heading).toBeVisible();
  const read = () => page.locator('cr-dialog').evaluate((el) => el.shadowRoot!.querySelector('dialog [role="status"]')?.textContent);
  await expect.poll(read).toBe('Succès : Commande enregistrée');
  // Le navigateur ne détecte pas un élément inerte au point : on compare l'image. Sous le fond assombri, le titre serait plus sombre.
  const overModal = await heading.screenshot();
  await page.keyboard.press('Escape');
  await expect(page.locator('cr-dialog')).not.toHaveAttribute('open');
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
  expect(overModal.equals(await heading.screenshot())).toBe(true);
});

for (const theme of ['light', 'dark']) {
  test(`one then three notifications have no axe violation, ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    const audit = async () =>
      (await new AxeBuilder({ page }).include('cr-toaster').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations;
    await press(page, 'toast-danger');
    await expect(toasts(page)).toHaveCount(1);
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
    expect(await audit()).toEqual([]);
    // Notifications sans durée : aucune barre ne les ferme pendant l'audit.
    await press(page, 'toast-five');
    await expect(toasts(page)).toHaveCount(3);
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
    expect(await audit()).toEqual([]);
  });
}
