import { expect, test, type Locator, type Page } from './fixtures';

/** Spec 010, US1 : les scénarios de mise en page en droite à gauche (la géométrie de chaque cadre est dans rtl-mirror). */
const rtl = async (page: Page) => {
  await page.goto('/');
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
};
const box = async (locator: Locator) => (await locator.boundingBox())!;
const table = (page: Page) => page.locator('cr-table[label="Commandes de la semaine"]');
const header = (page: Page, name: string) => table(page).getByRole('columnheader', { name: new RegExp(`^${name}`) });

test('a field puts its leading icon on the right, and its error starts on the right', async ({ page }) => {
  await rtl(page);
  const search = page.locator('cr-search').filter({ has: page.getByRole('searchbox', { name: 'Rechercher un produit' }) });
  expect((await box(search.locator('.bar > .icon'))).x).toBeGreaterThan((await box(search.locator('.entry'))).x);
  const host = page.locator('cr-date-picker[name="delivery"]');
  await page.getByRole('textbox', { name: 'Date de livraison' }).fill('99/99/2025');
  await page.getByRole('textbox', { name: 'Date de livraison' }).press('Tab');
  const error = host.locator('[part="error"]');
  await expect(error).toBeVisible();
  const own = await box(error);
  const field = await box(host);
  expect(Math.abs(own.x + own.width - (field.x + field.width))).toBeLessThan(2);
});

test('a switch knob starts on the right and moves to the left', async ({ page }) => {
  await rtl(page);
  const host = page.locator('cr-switch[name="wifi"]');
  const track = await box(host.locator('[part="track"]'));
  const knob = async () => {
    const at = await box(host.locator('.knob'));
    return at.x + at.width / 2 - (track.x + track.width / 2);
  };
  // Le changement de sens fait glisser la pastille vers son nouveau début.
  await expect.poll(knob).toBeGreaterThan(0);
  await host.locator('[part="control"]').click();
  await expect.poll(knob).toBeLessThan(0);
});

test('a table starts on the right: first column, pinned columns and scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await rtl(page);
  await table(page).scrollIntoViewIfNeeded();
  expect((await box(header(page, 'Montant'))).x).toBeGreaterThan((await box(header(page, 'Statut'))).x);
  await expect(header(page, 'Montant')).toHaveCSS('position', 'sticky');
  const scroller = table(page).locator('.scroll');
  const pinned = await box(header(page, 'Montant'));
  await scroller.evaluate((el) => el.scrollBy({ left: -120 }));
  await expect(scroller).toHaveClass(/scrolled/);
  expect(await scroller.evaluate((el) => el.scrollLeft)).toBeLessThan(0);
  expect((await box(header(page, 'Montant'))).x).toBeCloseTo(pinned.x, 0);
});

test('a collapsed sidebar sits on the right and shows its tooltip on the left of the item', async ({ page }) => {
  await page.goto('/cadre');
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const sidebar = page.getByTestId('sidebar');
  await sidebar.getByRole('button', { name: 'Replier la navigation' }).click();
  expect((await box(sidebar)).x).toBeGreaterThan((await box(page.getByTestId('main'))).x);
  const link = page.getByRole('link', { name: 'Clients' });
  await link.focus();
  const tip = sidebar.locator('[part~="tooltip"]');
  await expect(tip).toBeVisible();
  const own = await box(tip);
  expect(own.x + own.width).toBeLessThanOrEqual((await box(link)).x);
});

test('the server sends the direction, so the layout is mirrored before JavaScript runs', async ({ page }) => {
  const html = await (await page.request.get('/captures?dir=rtl')).text();
  expect(html).toMatch(/<main[^>]* dir="rtl"/);
});
