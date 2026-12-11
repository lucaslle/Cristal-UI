import { expect, test, type Locator, type Page } from './fixtures';

/** Spec 010, US3 : les icônes qui montrent un sens sont retournées en droite à gauche, les autres non. */
const rtl = async (page: Page, url: string) => {
  await page.goto(url);
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
};
const scales = (icons: Locator) => icons.evaluateAll((all) => all.map((el) => getComputedStyle(el).scale));
const frame = (page: Page, name: string) => page.locator(`[data-capture="${name}"]`);

test('chevrons of the pagination, the breadcrumb, the tree and the sidebar are flipped', async ({ page }) => {
  await rtl(page, '/captures');
  for (const name of ['cr-pagination', 'cr-breadcrumb', 'cr-tree', 'cr-sidebar']) {
    const flipped = await scales(frame(page, name).locator('[data-dir-icon]'));
    expect(flipped.length, name).toBeGreaterThan(0);
    expect(new Set(flipped), name).toEqual(new Set(['-1 1']));
  }
});

test('the calendar chevrons are flipped', async ({ page }) => {
  await rtl(page, '/');
  await page.locator('cr-date-picker[name="delivery"]').getByRole('button', { name: /date/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Choisir une date' });
  // Le calendrier se dessine après l'ouverture : on attend ses deux chevrons.
  await expect.poll(() => scales(dialog.locator('.nav [data-dir-icon]'))).toEqual(['-1 1', '-1 1']);
});

test('the open search arrow points to the right, the closed magnifier is not flipped', async ({ page }) => {
  await rtl(page, '/');
  const search = page.locator('cr-search').filter({ has: page.getByRole('searchbox', { name: 'Rechercher un produit' }) });
  const center = async (selector: string) => {
    const box = (await search.locator(selector).boundingBox())!;
    return box.x + box.width / 2;
  };
  const svg = await search.locator('.bar > .icon svg').boundingBox();
  // Loupe : le verre reste en haut à gauche.
  expect(await center('.lens')).toBeLessThan(svg!.x + svg!.width / 2);
  await page.getByRole('searchbox', { name: 'Rechercher un produit' }).fill('l');
  await expect(search.locator('.root')).toHaveAttribute('data-open', '');
  await expect.poll(async () => (await center('.head')) - (await center('.shaft'))).toBeGreaterThan(2);
});

test('down chevrons, sort arrows and trend arrows are not flipped', async ({ page }) => {
  await rtl(page, '/captures');
  const kept = [
    ...(await scales(frame(page, 'cr-sidebar').locator('cr-sidebar-group svg'))),
    ...(await scales(frame(page, 'cr-table').locator('th svg'))),
    ...(await scales(frame(page, 'cr-stat').locator('svg.arrow'))),
  ];
  expect(kept.length).toBeGreaterThan(2);
  expect(new Set(kept)).toEqual(new Set(['none']));
});
