import { expect, test, type Locator, type Page } from './fixtures';

/** Une couleur repérable par zone : `tag::part(nom) { outline-color }`, puis la couleur lue sur chaque élément qui porte la zone. */
const mark = (page: Page, tag: string, parts: string[]) =>
  page.addStyleTag({ content: parts.map((part, index) => `${tag}::part(${part}) { outline-color: rgb(${index + 1}, 99, 99); }`).join('\n') });

/** Pour chaque zone : le nombre d'éléments qui la portent, et ceux qui n'ont pas reçu sa couleur. */
const check = (host: Locator, parts: string[]) =>
  host.evaluate(
    (el, parts) =>
      parts.map((part, index) => {
        const all = [...el.shadowRoot!.querySelectorAll(`[part~="${part}"]`)];
        const missed = all.filter((node) => getComputedStyle(node).outlineColor !== `rgb(${index + 1}, 99, 99)`);
        return `${part}: ${all.length > 0 ? 'present' : 'absent'}, ${missed.length} sans la règle`;
      }),
    parts,
  );
const expected = (parts: string[]) => parts.map((part) => `${part}: present, 0 sans la règle`);

test.beforeEach(async ({ page }) => {
  await page.goto('/etats');
});

test('every table part takes its rule, pinned headers and rows loaded later included', async ({ page }) => {
  const table = page.getByTestId('table');
  const parts = ['toolbar', 'title', 'table', 'head', 'header', 'row', 'cell', 'status', 'footer', 'columns'];
  await mark(page, 'cr-table', parts);
  await page.getByTestId('more-rows').click();
  await expect.poll(() => table.evaluate((el) => el.shadowRoot!.querySelectorAll('[part~="row"]').length)).toBe(4);
  await expect.poll(() => check(table, parts)).toEqual(expected(parts));
  // L'en-tête de la colonne fixée porte la zone header, comme les autres.
  expect(await table.evaluate((el) => [...el.shadowRoot!.querySelectorAll('th[part~="header"]')].some((th) => th.textContent?.includes('Produit')))).toBe(true);
});

test('a selected row and its cells carry the selected part, the others do not', async ({ page }) => {
  const table = page.getByTestId('table');
  await page.addStyleTag({ content: 'cr-table::part(row selected) { outline-color: rgb(7, 7, 7); } cr-table::part(cell selected) { outline-color: rgb(8, 8, 8); }' });
  const colors = () =>
    table.evaluate((el) =>
      [...el.shadowRoot!.querySelectorAll('tbody tr')].map((tr) => [getComputedStyle(tr).outlineColor, ...[...tr.querySelectorAll('td')].map((td) => getComputedStyle(td).outlineColor)].join(' | ')),
    );
  const rows = await colors();
  // La page sélectionne la ligne d'id 2, la deuxième.
  expect(rows[1].split(' | ').every((color, index) => color === (index === 0 ? 'rgb(7, 7, 7)' : 'rgb(8, 8, 8)'))).toBe(true);
  expect(rows[0]).not.toContain('rgb(7, 7, 7)');
  expect(rows[0]).not.toContain('rgb(8, 8, 8)');
});

test('the grid shows its slots and placeholder parts while an item is moved', async ({ page }) => {
  const grid = page.getByTestId('grid');
  const parts = ['grid', 'slot', 'placeholder'];
  await mark(page, 'cr-grid-layout', parts);
  await grid.scrollIntoViewIfNeeded();
  await expect.poll(() => grid.locator('cr-grid-item').first().evaluate((el) => (el as HTMLElement).style.gridColumn)).not.toBe('');
  const box = (await grid.getByRole('button', { name: 'Déplacer Ventes' }).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 40, { steps: 5 });
  await expect.poll(() => check(grid, parts)).toEqual(expected(parts));
  await page.mouse.up();
});

test('the animated number keeps its digit part during and after the animation, and steps show check and spinner', async ({ page }) => {
  const number = page.getByTestId('number');
  await mark(page, 'cr-number', ['digits', 'digit']);
  await page.getByTestId('number-up').click();
  await expect.poll(() => check(number, ['digits', 'digit'])).toEqual(expected(['digits', 'digit']));
  await expect.poll(() => number.evaluate((el) => el.shadowRoot!.getAnimations().length)).toBe(0);
  expect(await check(number, ['digits', 'digit'])).toEqual(expected(['digits', 'digit']));

  const steps = page.getByTestId('steps');
  const stepParts = ['list', 'step', 'check', 'spinner'];
  await mark(page, 'cr-progress-steps', stepParts);
  await expect.poll(() => check(steps, stepParts)).toEqual(expected(stepParts));
});
