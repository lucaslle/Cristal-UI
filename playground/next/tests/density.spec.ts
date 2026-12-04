import { expect, test, type Page } from './fixtures';

type Density = 'none' | 'compact' | 'normal' | 'comfortable';
const choose = (page: Page, density: Density) => page.getByTestId(`density-${density}`).click();
const token = (page: Page, name: string) => page.evaluate((name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim(), name);

/** Une mesure dans le shadow DOM d'un composant repéré par data-testid. */
const measure = (page: Page, testId: string, selector: string, property: 'height' | 'minHeight' | 'paddingTop' | 'paddingLeft') =>
  page.evaluate(
    ([testId, selector, property]) => {
      const host = document.querySelector(`[data-testid="${testId}"]`)!;
      const element = selector === ':host' ? host : host.shadowRoot!.querySelector(selector)!;
      return property === 'height' ? `${Math.round(element.getBoundingClientRect().height)}px` : getComputedStyle(element)[property as 'minHeight'];
    },
    [testId, selector, property] as const,
  );

/** Les hauteurs et marges que la densité règle, sur l'écran de back-office. */
const sizes = async (page: Page) => ({
  field: await measure(page, 'status', '[part~="control"]', 'height'),
  search: await measure(page, 'search', '.bar', 'height'),
  date: await measure(page, 'date', 'input.control', 'height'),
  button: await measure(page, 'filter', 'button.control', 'height'),
  option: await measure(page, 'menu', '.item', 'minHeight'),
  pagination: await measure(page, 'pagination', '.item', 'height'),
  row: await measure(page, 'table', 'tbody td', 'paddingTop'),
  card: await measure(page, 'card', '.card', 'paddingLeft'),
  alert: await measure(page, 'alert', '.alert', 'paddingLeft'),
  popover: await measure(page, 'popover', '.panel', 'paddingLeft'),
  accordion: await measure(page, 'accordion-item', '.content', 'paddingLeft'),
});

const expected = async (page: Page, density: 'compact' | 'normal' | 'comfortable') => {
  const [xs, s, m, l] = await Promise.all(['--cr-control-xs', '--cr-control-s', '--cr-control-m', '--cr-control-l'].map((name) => token(page, name)));
  const [sm, lg, xl] = await Promise.all(['--cr-spacing-sm', '--cr-spacing-lg', '--cr-spacing-xl'].map((name) => token(page, name)));
  const steps = { compact: [s, xs, xs, '4px', sm], normal: [m, s, s, '10px', lg], comfortable: [l, m, m, '16px', xl] }[density];
  const [field, option, pagination, row, padding] = steps;
  return { field, search: density === 'normal' ? '50px' : field, date: field, button: field, option, pagination, row, card: padding, alert: padding, popover: padding, accordion: padding };
};

test.beforeEach(async ({ page }) => {
  await page.goto('/densite');
});

test('without a density class, the screen keeps today’s sizes', async ({ page }) => {
  await expect.poll(() => sizes(page)).toEqual(await expected(page, 'normal'));
});

test('one compact class tightens fields, buttons, options, rows and paddings', async ({ page }) => {
  await choose(page, 'compact');
  await expect.poll(() => sizes(page)).toEqual(await expected(page, 'compact'));
});

test('a part set back to normal inside a compact screen, and the page outside, keep today’s sizes', async ({ page }) => {
  await choose(page, 'compact');
  const m = await token(page, '--cr-control-m');
  await expect.poll(() => measure(page, 'normal-field', '[part~="control"]', 'height')).toBe(m);
  expect(await measure(page, 'normal-button', 'button.control', 'height')).toBe(m);
  expect(await measure(page, 'outside-field', '[part~="control"]', 'height')).toBe(m);
});

test('compact shows at least 20 % more table rows and fields in the window', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const visible = () =>
    page.evaluate(() => {
      const inWindow = (element: Element) => element.getBoundingClientRect().bottom <= innerHeight;
      const rows = [...document.querySelector('[data-testid="table"]')!.shadowRoot!.querySelectorAll('tbody tr')].filter(inWindow).length;
      const fields = [...document.querySelectorAll('[data-testid="screen"] :is(cr-input, cr-select, cr-search, cr-date-picker)')].filter(inWindow).length;
      return rows + fields;
    });
  const normal = await visible();
  await choose(page, 'compact');
  await expect.poll(visible).toBeGreaterThanOrEqual(Math.ceil(normal * 1.2));
});

test('a size set on a component, then a block of fields, win over the density', async ({ page }) => {
  await choose(page, 'compact');
  const [m, l] = await Promise.all(['--cr-control-m', '--cr-control-l'].map((name) => token(page, name)));
  await expect.poll(() => measure(page, 'big-button', 'button.control', 'height')).toBe(l);
  expect(await measure(page, 'sized-field', '[part~="control"]', 'height')).toBe(m);
  expect(await measure(page, 'block-field', '[part~="control"]', 'height')).toBe(l);
});

test('the table follows its container until the person chooses a density, which stays remembered', async ({ page }) => {
  const table = page.getByTestId('table');
  await page.evaluate(() => localStorage.removeItem('densite-commandes'));
  await page.reload();
  await choose(page, 'compact');
  await table.hover();
  await expect(table).toHaveAttribute('data-density', 'compact');
  await expect(table.getByRole('radio', { name: 'Compacte' })).toBeChecked();
  await expect.poll(() => measure(page, 'table', 'tbody td', 'paddingTop')).toBe('4px');

  // Masquer une colonne enregistre la disposition, sans densité : rien n'a été choisi.
  await table.getByRole('button', { name: /Colonnes/ }).click();
  await table.getByRole('checkbox', { name: 'Client' }).uncheck();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('densite-commandes') ?? '{}').density)).toBeUndefined();

  await page.keyboard.press('Escape');
  // Le bouton radio est masqué dans son libellé : on clique le libellé, comme la personne.
  await table.getByText('Confortable', { exact: true }).click();
  await expect(table).toHaveAttribute('data-density', 'comfortable');
  await expect.poll(() => measure(page, 'table', 'tbody td', 'paddingTop')).toBe('16px');
  await page.reload();
  await choose(page, 'compact');
  await expect(table).toHaveAttribute('data-density', 'comfortable');
  await expect.poll(() => measure(page, 'table', 'tbody td', 'paddingTop')).toBe('16px');
});

test('one comfortable class goes one step up, without leaving the scale or breaking the payment form', async ({ page }) => {
  await choose(page, 'comfortable');
  await expect.poll(() => sizes(page)).toEqual(await expected(page, 'comfortable'));
  expect(await measure(page, 'big-button', 'button.control', 'height')).toBe(await token(page, '--cr-control-l'));
  const overflow = await page.getByTestId('payment').evaluate((form) => {
    const box = form.getBoundingClientRect();
    return [...form.querySelectorAll('*')].filter((element) => element.getBoundingClientRect().right > box.right + 1).map((element) => element.localName);
  });
  expect(overflow).toEqual([]);
});
