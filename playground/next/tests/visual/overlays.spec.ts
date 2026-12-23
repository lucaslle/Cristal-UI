import { expect, test, type Locator, type Page } from '../fixtures';
import { open, type Theme } from './capture';

const frame = (page: Page, name: string) => page.locator(`[data-capture="${name}"]`);

/** Le cadre placé au centre de la fenêtre avant l'ouverture : même défilement, donc même placement, à chaque passage. */
const centered = async (page: Page, name: string) => {
  await frame(page, name).evaluate((element) => element.scrollIntoView({ block: 'center' }));
  return frame(page, name);
};
/** Les déclencheurs des modales et de la notification, au centre de la fenêtre comme les cadres. */
const opener = async (page: Page, id: string) => {
  const trigger = page.getByTestId('triggers').locator(`[data-testid="${id}"]`);
  await trigger.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await trigger.click();
};

/** Chaque composant qui s'ouvre au-dessus de la page : comment l'ouvrir, puis la zone ouverte à capturer. */
const overlays: Record<string, (page: Page) => Promise<Locator>> = {
  'cr-select': async (page) => (await (await centered(page, 'cr-select--m')).getByRole('combobox').click(), frame(page, 'cr-select--m').locator('[part~="control"], [part~="listbox"]')),
  'cr-date-picker': async (page) => (await (await centered(page, 'cr-date-picker--m')).getByRole('button', { name: /date/ }).click(), frame(page, 'cr-date-picker--m').locator('[part~="calendar"]')),
  'cr-date-range': async (page) => (await (await centered(page, 'cr-date-range--m')).getByRole('button', { name: 'Choisir une période' }).click(), frame(page, 'cr-date-range--m').locator('[part~="calendar"]')),
  'cr-color-picker': async (page) => (await (await centered(page, 'cr-color-picker')).getByRole('button', { name: /^Choisir une couleur/ }).click(), frame(page, 'cr-color-picker').locator('[part~="control"], [part~="panel"]')),
  'cr-rich-text': async (page) => (await (await centered(page, 'cr-rich-text')).getByText('Voir la tasse').click(), await frame(page, 'cr-rich-text').getByRole('button', { name: 'Lien', exact: true }).click(), frame(page, 'cr-rich-text').locator('[part~="toolbar"], [part~="link-form"], [part~="control"]')),
  'cr-time-picker': async (page) => (await (await centered(page, 'cr-time-picker--m')).getByRole('combobox').press('ArrowDown'), frame(page, 'cr-time-picker--m').locator('[part~="control"], [part~="listbox"]')),
  'cr-date-time': async (page) => (await (await centered(page, 'cr-date-time--m')).getByRole('button', { name: /date/ }).click(), frame(page, 'cr-date-time--m').locator('[part~="calendar"]')),
  'cr-date-time--liste': async (page) => (await (await centered(page, 'cr-date-time--m')).getByRole('combobox').press('ArrowDown'), frame(page, 'cr-date-time--m').locator('[part~="control"], [part~="listbox"]')),
  'cr-date-range--deux-mois': async (page) => (await (await centered(page, 'cr-date-range--deux-mois')).getByRole('button', { name: 'Choisir une période' }).click(), frame(page, 'cr-date-range--deux-mois').locator('[part~="calendar"]')),
  'cr-menu': async (page) => (await (await centered(page, 'cr-menu')).getByRole('button', { name: 'Actions' }).click(), frame(page, 'cr-menu').locator('[part~="trigger"], [part~="menu"]')),
  'cr-popover': async (page) => (await (await centered(page, 'cr-popover')).getByRole('button', { name: 'Partager' }).click(), frame(page, 'cr-popover').locator('[part~="trigger"], [part~="panel"]')),
  'cr-tooltip': async (page) => (await (await centered(page, 'cr-tooltip')).getByRole('button').hover(), frame(page, 'cr-tooltip').locator('cr-button, [part~="tooltip"]')),
  'cr-hover-card': async (page) => (await (await centered(page, 'cr-hover-card')).getByRole('link').hover(), frame(page, 'cr-hover-card').locator('a, [part~="card"]')),
  'cr-confirm': async (page) => (await (await centered(page, 'cr-confirm')).getByRole('button', { name: 'Supprimer' }).click(), frame(page, 'cr-confirm').locator('[part~="question"], [part~="cancel"], [part~="confirm"]')),
  'cr-search': async (page) => (await (await centered(page, 'cr-search--m')).getByRole('searchbox').click(), frame(page, 'cr-search--m').locator('[part~="control"], [part~="chip"]')),
  'cr-context-menu': async (page) => (await (await centered(page, 'cr-context-menu')).getByText('Commande 1042').click({ button: 'right', position: { x: 40, y: 8 } }), frame(page, 'cr-context-menu').locator('cr-text, [part~="menu"]')),
  'cr-dialog': async (page) => (await opener(page, 'open-dialog'), page.locator('cr-dialog [part~="dialog"]')),
  'cr-drawer': async (page) => (await opener(page, 'open-drawer'), page.locator('cr-drawer [part~="dialog"]')),
  'cr-command-palette': async (page) => (await opener(page, 'open-palette'), page.locator('cr-command-palette [part~="dialog"]')),
  'cr-toaster': async (page) => (await opener(page, 'open-toast'), page.locator('cr-toaster cr-alert [part~="alert"]')),
};

/** La zone qui entoure tous les éléments ouverts, avec une marge : elle ne dépend pas du défilement de la page. */
const around = async (region: Locator) => {
  const boxes = (await Promise.all((await region.all()).map((item) => item.boundingBox()))).filter((box) => box !== null);
  const x = Math.floor(Math.min(...boxes.map((box) => box.x))) - 8;
  const y = Math.floor(Math.min(...boxes.map((box) => box.y))) - 8;
  const right = Math.ceil(Math.max(...boxes.map((box) => box.x + box.width))) + 8;
  const bottom = Math.ceil(Math.max(...boxes.map((box) => box.y + box.height))) + 8;
  return { x: Math.max(0, x), y: Math.max(0, y), width: right - Math.max(0, x), height: bottom - Math.max(0, y) };
};

/** Les animations d'ouverture finies, et une zone qui ne bouge plus entre deux mesures. */
const settled = async (page: Page, region: Locator) => {
  await page.evaluate(() =>
    Promise.all(document.getAnimations().filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity).map((animation) => animation.finished.catch(() => undefined))),
  );
  let last = '';
  await expect
    .poll(async () => {
      const box = JSON.stringify(await around(region));
      const same = box === last;
      last = box;
      return same;
    }, { intervals: [100] })
    .toBe(true);
  return JSON.parse(last) as Awaited<ReturnType<typeof around>>;
};

for (const theme of ['light', 'dark'] as Theme[]) {
  for (const [tag, show] of Object.entries(overlays)) {
    test(`${tag} opened matches its reference, ${theme} theme`, async ({ page }) => {
      await open(page, theme);
      const region = await show(page);
      await expect(region.last()).toBeVisible();
      await expect(page).toHaveScreenshot(`${tag}--ouvert--${theme}.png`, { clip: await settled(page, region) });
    });
  }
}
