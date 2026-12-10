import { expect, test } from './fixtures';

test.use({ timezoneId: 'America/New_York' });

test.beforeEach(async ({ page }) => {
  await page.goto('/donnees');
});

test('an ordered list of events, in the written order (FR-017)', async ({ page }) => {
  const timeline = page.getByTestId('timeline');
  await expect(timeline.locator('ol')).toHaveCount(1);
  await expect(timeline.getByRole('listitem')).toHaveCount(5);
  const headings = await timeline.locator('cr-timeline-item').evaluateAll((items) => items.map((item) => item.getAttribute('heading')));
  expect(headings).toEqual(['Commande passée', 'Paiement accepté', 'Expédiée', 'Livraison échouée', 'Retour demandé']);
});

test('dates are formatted in the page language, machine-readable, without a shifted day (FR-018)', async ({ page }) => {
  const dates = page.getByTestId('timeline').locator('time');
  await expect(dates.nth(2)).toHaveText('2 décembre 2026');
  await expect(dates.nth(2)).toHaveAttribute('datetime', '2026-12-02');
  await expect(dates.nth(0)).toHaveAttribute('datetime', '2026-12-01T09:12');
  await expect(page.getByTestId('timeline-en').locator('time')).toHaveText('December 3, 2026');
});

test('dateText replaces the shown date and keeps the machine date', async ({ page }) => {
  const last = page.getByTestId('timeline').locator('time').nth(4);
  await expect(last).toHaveText('Hier');
  await expect(last).toHaveAttribute('datetime', '2026-12-08');
});

test('a status shows an icon and a color, and is read as text (FR-019)', async ({ page }) => {
  const failed = page.getByTestId('timeline').locator('cr-timeline-item[status="danger"]');
  await expect(failed.locator('[part="marker"] svg')).toHaveCount(1);
  await expect(failed.locator('[part="heading"]')).toHaveText('Erreur : Livraison échouée');
  const placed = page.getByTestId('timeline').locator('cr-timeline-item').first();
  await expect(placed.locator('[part="marker"] svg')).toHaveCount(0);
  await expect(placed.locator('[part="heading"]')).toHaveText('Commande passée');
  const color = (item: typeof failed) => item.locator('[part="marker"]').evaluate((el) => getComputedStyle(el).color);
  expect(await color(failed)).not.toBe(await color(placed));
  await expect(page.getByTestId('timeline-en').locator('[part="heading"]')).toHaveText('Error: Delivery failed');
});

test('a link in the text keeps its behaviour', async ({ page }) => {
  await page.getByTestId('timeline-link').getByRole('link').click();
  await expect(page).toHaveURL(/#suivi$/);
});

test('an empty timeline says so', async ({ page }) => {
  await expect(page.getByTestId('timeline-empty')).toHaveText('Aucun événement');
});
