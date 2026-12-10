import { expect, test, type Page } from './fixtures';

/** Spec 010, US2 : en droite à gauche, ce qui suit le pointeur suit la main, et les poignées sont du côté intérieur. */
const rtl = async (page: Page) => {
  await page.goto('/');
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
};
const drag = async (page: Page, x: number, y: number, dx: number, dy: number) => {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 8 });
  await page.mouse.up();
};

test('dragging the edge of a column toward the left widens it', async ({ page }) => {
  await rtl(page);
  const table = page.locator('cr-table[label="Commandes de la semaine"]');
  await table.scrollIntoViewIfNeeded();
  const canal = table.getByRole('columnheader', { name: /^Canal/ });
  const before = await canal.evaluate((th) => (th as HTMLElement).offsetWidth);
  const box = (await canal.boundingBox())!;
  await drag(page, box.x + 3, box.y + box.height / 2, -60, 0);
  await expect.poll(() => canal.evaluate((th) => (th as HTMLElement).offsetWidth)).toBe(before + 60);
});

test('a grid widget follows the pointer toward the left', async ({ page }) => {
  await rtl(page);
  const dash = page.locator('cr-grid-layout');
  await dash.scrollIntoViewIfNeeded();
  const handle = (await dash.getByRole('button', { name: 'Déplacer Revenus' }).boundingBox())!;
  await drag(page, handle.x + 10, handle.y + 10, -320, 20);
  await expect.poll(() => page.locator('cr-grid-item#revenus').evaluate((el) => (el as HTMLElement).style.gridColumn)).toBe('4 / span 4');
});

test('the drawer corner sits on the inner side and resizes from it', async ({ page }) => {
  await rtl(page);
  await page.getByRole('button', { name: 'Note rapide' }).click();
  const note = page.getByRole('dialog', { name: 'Note' });
  await expect(note).toBeVisible();
  await page.waitForTimeout(800);
  const start = (await note.boundingBox())!;
  const corner = (await note.getByRole('button', { name: 'Redimensionner le panneau' }).boundingBox())!;
  // Tiroir posé à la fin, donc à gauche : son bord intérieur est à droite.
  expect(corner.x + corner.width).toBeGreaterThan(start.x + start.width - 40);
  await drag(page, corner.x + 12, corner.y + 12, 120, 0);
  const resized = (await note.boundingBox())!;
  expect(Math.round(resized.width - start.width)).toBe(120);
  expect(Math.round(resized.x)).toBe(Math.round(start.x));
});
