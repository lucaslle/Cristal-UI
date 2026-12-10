import { expect, test, type Locator, type Page } from './fixtures';

/** Spec 010, US4 : en droite à gauche, un panneau s'aligne sur le bord droit de son déclencheur et reste dans l'écran. */
const rtl = async (page: Page, url = '/') => {
  await page.goto(url);
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
};
const box = async (locator: Locator) => (await locator.boundingBox())!;
/** Bord droit, infini tant que l'élément n'est pas affiché (le sondage réessaie). */
const right = async (locator: Locator) => {
  const at = await locator.boundingBox();
  return at ? at.x + at.width : Infinity;
};
/** Écart entre les bords droits, attendu une fois l'animation d'ouverture finie. */
const rightAligned = (panel: Locator, trigger: Locator) => expect.poll(async () => Math.abs((await right(panel)) - (await right(trigger))), { timeout: 3000 }).toBeLessThan(2);

test('list, menu, popover, hover card and calendar line up with the right edge of their trigger', async ({ page }) => {
  await rtl(page);
  const select = page.locator('cr-select').filter({ has: page.getByRole('combobox', { name: 'Pays' }) });
  await page.getByRole('combobox', { name: 'Pays' }).click();
  await rightAligned(select.getByRole('listbox'), page.getByRole('combobox', { name: 'Pays' }));
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'fade', exact: true }).click();
  await rightAligned(page.getByRole('menu', { name: 'fade' }), page.getByRole('button', { name: 'fade', exact: true }));
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Partager' }).click();
  await rightAligned(page.getByRole('dialog', { name: 'Partager' }), page.getByRole('button', { name: 'Partager' }));
  await page.keyboard.press('Escape');

  await page.getByRole('link', { name: 'Mia Laurent' }).hover();
  await rightAligned(page.locator('cr-hover-card [part="card"]'), page.getByRole('link', { name: 'Mia Laurent' }));
  await page.mouse.move(0, 0);

  const picker = page.locator('cr-date-picker[name="delivery"]');
  await picker.getByRole('button', { name: /date/ }).click();
  await rightAligned(page.getByRole('dialog', { name: 'Choisir une date' }), picker.locator('.box'));
});

test('near the left edge of the screen, a panel shifts to stay visible', async ({ page }) => {
  await rtl(page);
  const trigger = page.getByRole('button', { name: 'fade', exact: true });
  // Le déclencheur collé au bord gauche : le menu, plus large, déborderait à gauche.
  await trigger.evaluate((el) => Object.assign((el as HTMLElement).style, { position: 'fixed', left: '0', top: '200px', width: '40px' }));
  await trigger.click();
  const menu = page.getByRole('menu', { name: 'fade' });
  await expect.poll(async () => (await box(menu)).x, { timeout: 3000 }).toBeGreaterThanOrEqual(4);
});

test('a context menu opened at the pointer spreads to the left of the point', async ({ page }) => {
  await rtl(page, '/outils');
  const row = page.getByTestId('ligne 3');
  await row.scrollIntoViewIfNeeded();
  const at = await box(row);
  const x = at.x + at.width - 30;
  await row.click({ button: 'right', position: { x: at.width - 30, y: 10 } });
  const menu = page.getByRole('menu', { name: 'Actions de la commande' });
  await expect.poll(async () => Math.abs((await right(menu)) - x), { timeout: 3000 }).toBeLessThan(8);
});

test('a start tooltip sits on the right of its trigger, an end tooltip on the left', async ({ page }) => {
  await rtl(page);
  const host = page.locator('cr-tooltip').filter({ has: page.getByRole('button', { name: 'Copier le lien' }) });
  const button = page.getByRole('button', { name: 'Copier le lien' });
  const tip = page.getByRole('tooltip', { name: "Copie l'adresse de la page" });
  for (const [placement, side] of [
    ['start', 1],
    ['end', -1],
  ] as const) {
    await host.evaluate((el, placement) => el.setAttribute('placement', placement), placement);
    await button.hover();
    await expect(tip).toBeVisible();
    const [own, anchor] = [await box(tip), await box(button)];
    const offset = own.x + own.width / 2 - (anchor.x + anchor.width / 2);
    expect(Math.sign(offset), placement).toBe(side);
    await page.mouse.move(0, 0);
    await expect(tip).toBeHidden();
  }
});
