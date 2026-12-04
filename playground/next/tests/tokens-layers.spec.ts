import { expect, test, type Page } from './fixtures';

const tooltip = (page: Page) => page.getByTestId('layers-tooltip');
const header = (page: Page) => page.getByTestId('sticky-header');

/** Ordre d'empilement de l'infobulle (dans le shadow DOM) et de la zone des notifications. */
const layers = (page: Page) =>
  page.evaluate(() => ({
    tooltip: getComputedStyle(document.querySelector('[data-testid="layers-tooltip"]')!.shadowRoot!.querySelector('.tooltip')!).zIndex,
    toast: getComputedStyle(document.querySelector('cr-toaster')!).zIndex,
  }));

/** Ce que le navigateur montre au centre de l'infobulle, une fois remontée sous l'en-tête collant. */
const onTop = async (page: Page) => {
  await page.evaluate(() => window.scrollTo(0, 0));
  await tooltip(page).getByRole('button').hover();
  const bubble = page.getByRole('tooltip', { name: "Aide de l'infobulle" });
  await expect(bubble).toBeVisible();
  // L'infobulle grandit depuis son bord bas : on mesure une fois à sa taille finale.
  await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-testid="layers-tooltip"]')!.shadowRoot!.querySelector('.tooltip')!).scale === '1');
  const box = (await bubble.boundingBox())!;
  return page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.getAttribute('data-testid') ?? document.elementFromPoint(x, y)?.localName, [box.x + box.width / 2, box.y + box.height / 2]);
};

test.beforeEach(async ({ page }) => {
  await page.goto('/tokens');
  await page.getByTestId('open-toast').click();
  await expect(page.locator('cr-toaster')).toBeAttached();
});

test('tooltip and notifications keep their stacking order by default', async ({ page }) => {
  expect(await layers(page)).toEqual({ tooltip: '10', toast: '1000' });
  // Sous l'en-tête collant de l'application (z-index 1500), l'infobulle reste dessous, comme aujourd'hui.
  expect(await onTop(page)).toBe('sticky-header');
});

test('raising the stacking tokens puts them above an application header', async ({ page }) => {
  await page.addStyleTag({ content: ':root { --cr-z-tooltip: 1600; --cr-z-toast: 2000; }' });
  expect(await layers(page)).toEqual({ tooltip: '1600', toast: '2000' });
  expect(await onTop(page)).toBe('layers-tooltip');
  await expect(header(page)).toBeVisible();
});
