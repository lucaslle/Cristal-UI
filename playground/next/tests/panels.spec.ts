import { expect, test, type Page } from './fixtures';

const width = async (page: Page, testId: string, label: string) => (await page.getByTestId(testId).locator(`cr-panel[label="${label}"]`).first().boundingBox())!.width;
const height = async (page: Page, label: string) => (await page.locator(`cr-panel[label="${label}"]`).boundingBox())?.height ?? 0;

test.beforeEach(async ({ page }) => {
  await page.goto('/avances');
  await page.getByTestId('panels').scrollIntoViewIfNeeded();
});

test('dragging the bar shares the room and reports once, at release (US2-1, FR-015)', async ({ page }) => {
  const before = await width(page, 'panels', 'Liste');
  const box = (await page.getByRole('separator', { name: 'Liste' }).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 50, box.y + box.height / 2, { steps: 5 });
  await page.mouse.move(box.x + 100, box.y + box.height / 2, { steps: 5 });
  await expect(page.getByTestId('panels-sizes')).toHaveText('');
  await page.mouse.up();
  await expect(page.getByTestId('panels-sizes')).not.toHaveText('');
  expect(await width(page, 'panels', 'Liste')).toBeCloseTo(before + 100, -1);
});

test('dragging stops at the minimum', async ({ page }) => {
  const box = (await page.getByRole('separator', { name: 'Liste' }).boundingBox())!;
  await page.mouse.move(box.x, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(0, box.y + 20, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByRole('separator', { name: 'Liste' })).toHaveAttribute('aria-valuenow', '20');
});

test('arrows move by 1, Shift by 10, Home and End to the limits; 60 % from the keyboard alone (US2-2, SC-003)', async ({ page }) => {
  const bar = page.getByRole('separator', { name: 'Liste' });
  await bar.focus();
  await page.keyboard.press('ArrowRight');
  await expect(bar).toHaveAttribute('aria-valuenow', '36');
  await page.keyboard.press('Shift+ArrowRight');
  await expect(bar).toHaveAttribute('aria-valuenow', '46');
  await page.keyboard.press('Home');
  await expect(bar).toHaveAttribute('aria-valuenow', '20');
  await page.keyboard.press('End');
  await expect(bar).toHaveAttribute('aria-valuenow', '100');
  await page.keyboard.press('Home');
  for (const key of ['Shift+ArrowRight', 'Shift+ArrowRight', 'Shift+ArrowRight', 'Shift+ArrowRight']) await page.keyboard.press(key);
  await expect(bar).toHaveAttribute('aria-valuenow', '60');
  await expect(page.getByTestId('panels-sizes')).toHaveText('[60,40]');
});

test('the bar is a separator named after the panel it controls, with its size (US2-3)', async ({ page }) => {
  const bar = page.getByRole('separator', { name: 'Liste' });
  await expect(bar).toHaveAttribute('aria-orientation', 'vertical');
  await expect(bar).toHaveAttribute('aria-valuenow', '35');
  await expect(bar).toHaveAttribute('aria-valuemin', '20');
  await expect(bar).toHaveAttribute('aria-valuemax', '100');
  const inner = page.getByRole('separator', { name: 'Journal' });
  await expect(inner).toHaveAttribute('aria-orientation', 'horizontal');
  await expect(inner).toHaveAttribute('aria-valuenow', '25');
});

test('Enter folds the log and unfolds it to its previous size (US2-4)', async ({ page }) => {
  const bar = page.getByRole('separator', { name: 'Journal' });
  await bar.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('panels-log')).toHaveAttribute('collapsed', '');
  await expect(page.getByTestId('panels-sizes')).toHaveText('[100,0]');
  expect(await height(page, 'Journal')).toBe(0);
  await page.keyboard.press('Enter');
  await expect(bar).toHaveAttribute('aria-valuenow', '25');
  await expect(page.getByTestId('panels-log')).not.toHaveAttribute('collapsed');
});

test('collapsed set by the application folds and unfolds the panel', async ({ page }) => {
  await page.getByTestId('panels-collapse').click();
  await expect(page.getByRole('separator', { name: 'Journal' })).toHaveAttribute('aria-valuenow', '0');
  await page.getByTestId('panels-collapse').click();
  await expect(page.getByRole('separator', { name: 'Journal' })).toHaveAttribute('aria-valuenow', '25');
});

test('a nested group changes only its own panels (US2-6)', async ({ page }) => {
  const before = await width(page, 'panels', 'Liste');
  await page.getByRole('separator', { name: 'Journal' }).focus();
  await page.keyboard.press('Shift+ArrowUp');
  await expect(page.getByRole('separator', { name: 'Journal' })).toHaveAttribute('aria-valuenow', '35');
  expect(await width(page, 'panels', 'Liste')).toBe(before);
});

test('sizes given outside the limits are brought back within', async ({ page }) => {
  const left = await width(page, 'panels-saved', 'Gauche');
  const right = await width(page, 'panels-saved', 'Droite');
  expect(left / (left + right)).toBeCloseTo(0.3, 2);
});

test('the bar can be grabbed over 24 × 24 px', async ({ page }) => {
  const size = await page.getByRole('separator', { name: 'Liste' }).evaluate((el) => {
    const style = getComputedStyle(el, '::before');
    return [parseFloat(style.width), el.getBoundingClientRect().height];
  });
  expect(size[0]).toBeGreaterThanOrEqual(24);
  expect(size[1]).toBeGreaterThanOrEqual(24);
});

test('in a narrow window, panels never overlap', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  const list = (await page.locator('cr-panel[label="Liste"]').boundingBox())!;
  const detail = (await page.locator('cr-panel[label="Détail et journal"]').boundingBox())!;
  expect(list.x + list.width).toBeLessThanOrEqual(detail.x + 1);
});

test('right to left: the left arrow grows the first panel', async ({ page }) => {
  const bar = page.getByTestId('panels-rtl').getByRole('separator');
  await bar.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(bar).toHaveAttribute('aria-valuenow', '51');
});
