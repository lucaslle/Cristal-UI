import { expect, test, type Page } from './fixtures';

const card = (page: Page, testId: string) => page.getByTestId(testId);
const part = (page: Page, testId: string, name: string) => card(page, testId).locator(`[part="${name}"]`);
const colorOf = (page: Page, testId: string) => part(page, testId, 'change').locator('strong').evaluate((el) => getComputedStyle(el).color);

test.beforeEach(async ({ page }) => {
  await page.goto('/donnees');
});

test('label, value, change and line, read in this order (FR-001, FR-004)', async ({ page }) => {
  await expect(card(page, 'stat-sales')).toMatchAriaSnapshot(`
    - paragraph: Chiffre d'affaires
    - text: 48 230 €
    - paragraph: en hausse de 12 % par rapport au mois dernier
    - img /Chiffre d'affaires/
  `);
  await expect(card(page, 'stat-en')).toMatchAriaSnapshot(`
    - paragraph: Revenue
    - text: 48,230 €
    - paragraph: up 12% compared to last month
    - img /Revenue/
  `);
});

test('the values of a row of cards line up, with or without a line', async ({ page }) => {
  const tops = await Promise.all(['stat-sales', 'stat-returns', 'stat-baskets', 'stat-visits'].map(async (id) => (await part(page, id, 'value').boundingBox())!.y));
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
  await expect(part(page, 'stat-visits', 'sparkline')).toHaveCount(0);
});

test('the change shows an arrow, a sign and a color that inverse swaps (FR-003, SC-002)', async ({ page }) => {
  for (const id of ['stat-sales', 'stat-returns', 'stat-visits']) await expect(part(page, id, 'change').locator('.arrow')).toHaveCount(1);
  await expect(part(page, 'stat-sales', 'change').locator('strong')).toHaveText('+12 %');
  await expect(part(page, 'stat-returns', 'change').locator('strong')).toHaveText('+12 %');
  expect(await colorOf(page, 'stat-sales')).not.toBe(await colorOf(page, 'stat-returns'));
  expect(await colorOf(page, 'stat-visits')).toBe(await colorOf(page, 'stat-returns'));
});

test('a zero change has no arrow, a neutral color, and reads steady', async ({ page }) => {
  const change = part(page, 'stat-baskets', 'change');
  await expect(change.locator('.arrow')).toHaveCount(0);
  await expect(change.locator('strong')).toHaveText('0 %');
  await expect(change.locator('.sr-only')).toHaveText('stable par rapport au mois dernier');
  expect(await colorOf(page, 'stat-baskets')).toBe(await part(page, 'stat-baskets', 'label').evaluate((el) => getComputedStyle(el).color));
});

test('a new value is animated like cr-number', async ({ page }) => {
  await page.getByTestId('stat-bump').click();
  await expect.poll(() => card(page, 'stat-sales').locator('cr-number').evaluate((el) => el.shadowRoot!.getAnimations().length), { intervals: [16] }).toBeGreaterThan(0);
  await expect(card(page, 'stat-sales')).toContainText('49 480');
});

test('loading keeps the final size and says so (FR-006)', async ({ page }) => {
  const loading = card(page, 'stat-loading');
  await expect(loading).toHaveAttribute('aria-busy', 'true');
  await expect(loading).toContainText('Chargement…');
  const before = (await loading.boundingBox())!.height;
  await page.getByTestId('stat-ready').click();
  await expect(loading).not.toHaveAttribute('aria-busy', 'true');
  await expect(part(page, 'stat-loading', 'value')).toContainText('86');
  expect(Math.abs((await loading.boundingBox())!.height - before)).toBeLessThanOrEqual(1);
});

test('an error replaces the value, the change and the line', async ({ page }) => {
  await expect(part(page, 'stat-error', 'error')).toHaveText('Chiffres indisponibles. Rechargez la page.');
  await expect(card(page, 'stat-error').locator('cr-number, cr-sparkline')).toHaveCount(0);
});

test('a long value and label stay inside a narrow card (SC-004)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const inner = page.getByTestId('stat-narrow').locator('cr-stat');
  const [outer, box] = [(await page.getByTestId('stat-narrow').boundingBox())!, (await inner.boundingBox())!];
  expect(box.width).toBeLessThanOrEqual(outer.width + 0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('a card without a label warns in the console', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  await page.goto('/donnees');
  expect(warnings.some((text) => text.includes('cr-stat'))).toBe(true);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('a new value takes its place without moving', async ({ page }) => {
    await page.getByTestId('stat-bump').click();
    const moving = await card(page, 'stat-sales')
      .locator('cr-number')
      .evaluate((el) => el.shadowRoot!.getAnimations().filter((animation) => /translate|rotate|blur/.test(JSON.stringify((animation.effect as KeyframeEffect).getKeyframes()))).length);
    expect(moving).toBe(0);
    await expect(card(page, 'stat-sales')).toContainText('49 480');
  });
});
