import { expect, test, type Page } from './fixtures';

const list = (page: Page, testId = 'descriptions') => page.getByTestId(testId);
const boxes = (page: Page, selector: string) => list(page).locator(selector).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/donnees');
});

test('a wide container shows labels and values in two aligned columns (FR-008)', async ({ page }) => {
  const [terms, values] = [await boxes(page, 'dt'), await boxes(page, 'dd')];
  expect(new Set(terms.map((box) => Math.round(box.x))).size).toBe(1);
  expect(new Set(values.map((box) => Math.round(box.x))).size).toBe(1);
  terms.forEach((term, index) => {
    expect(values[index].x).toBeGreaterThan(term.x + term.width - 1);
    expect(Math.abs(values[index].y - term.y)).toBeLessThanOrEqual(1);
  });
});

test('a narrow container stacks each label over its value, without horizontal scrolling (SC-004)', async ({ page }) => {
  await page.getByTestId('descriptions-toggle').click();
  await expect(page.getByTestId('descriptions-box')).toHaveCSS('width', '375px');
  const [terms, values] = [await boxes(page, 'dt'), await boxes(page, 'dd')];
  terms.forEach((term, index) => {
    expect(Math.round(values[index].x)).toBe(Math.round(term.x));
    expect(values[index].y).toBeGreaterThanOrEqual(term.y + term.height - 1);
  });
  const box = page.getByTestId('descriptions-box');
  expect(await box.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('screen readers get a description list, each value after its label (FR-007)', async ({ page }) => {
  await expect(list(page).locator('dl')).toHaveCount(1);
  await expect(list(page).getByRole('term')).toHaveCount(6);
  await expect(list(page)).toMatchAriaSnapshot(`
    - term: Client
    - definition: Mia Laurent
    - term: Date
    - definition: 3 décembre 2026
  `);
});

test('an empty value shows a dash and reads not provided, in the page language (FR-009)', async ({ page }) => {
  await expect(list(page)).toMatchAriaSnapshot(`
    - term: Note interne
    - definition: non renseigné
  `);
  await expect(list(page).locator('.none')).toHaveText('—');
  await expect(list(page, 'descriptions-en')).toMatchAriaSnapshot(`
    - term: Internal note
    - definition: not provided
  `);
});

test('a component in a value keeps its look (FR-010)', async ({ page }) => {
  const style = (testId: string) => page.getByTestId(testId).locator('[part~="badge"]').evaluate((el) => {
    const css = getComputedStyle(el);
    return [css.color, css.backgroundColor, css.fontSize, css.height];
  });
  expect(await style('descriptions-badge')).toEqual(await style('badge-alone'));
});

test('a long label wraps without pushing the values out of the container', async ({ page }) => {
  const container = (await page.getByTestId('descriptions-box').boundingBox())!;
  for (const box of await boxes(page, 'dd')) expect(box.x + box.width).toBeLessThanOrEqual(container.x + container.width);
});

test('a pair added by the code takes its place', async ({ page }) => {
  await page.getByTestId('descriptions-add').click();
  await expect(list(page).getByRole('term')).toHaveCount(7);
  await expect(list(page)).toMatchAriaSnapshot(`
    - term: Transporteur
    - definition: Colis rapide
  `);
});
