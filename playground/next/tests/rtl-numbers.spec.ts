import { expect, test, type Locator, type Page } from './fixtures';

/** Spec 010, US5 : en droite à gauche, nombres, dates et codes se lisent dans leur ordre, et se saisissent de gauche à droite. */
const frame = (page: Page, name: string) => page.locator(`[data-capture="${name}"]`);

/** Les caractères d'un élément (racines fantômes comprises) dans l'ordre où ils s'affichent : ligne par ligne, de gauche à droite. */
const seen = (locator: Locator) =>
  locator.evaluate((root) => {
    const chars: { c: string; x: number; y: number }[] = [];
    const visit = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? '';
        for (let i = 0; i < text.length; i++) {
          if (!text[i].trim()) continue;
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (r.width) chars.push({ c: text[i], x: r.x, y: Math.round(r.y + r.height / 2) });
        }
      }
      if (node instanceof Element && node.shadowRoot) node.shadowRoot.childNodes.forEach(visit);
      if (!(node instanceof HTMLStyleElement)) node.childNodes.forEach(visit);
    };
    visit(root);
    return chars
      .sort((a, b) => (Math.abs(a.y - b.y) > 4 ? a.y - b.y : a.x - b.x))
      .map((char) => char.c)
      .join('');
  });

const targets = (page: Page) => [
  frame(page, 'cr-number').locator('cr-number [part="digits"]').first(),
  frame(page, 'cr-stat').locator('cr-number [part="digits"]').first(),
  frame(page, 'cr-stat').locator('.change strong').first(),
  frame(page, 'cr-progress').locator('[part="value"]').first(),
  frame(page, 'cr-table').locator('td.end .text').first(),
  frame(page, 'cr-timeline').locator('.date').first(),
  ...[0, 1, 2].map((index) => frame(page, 'cr-pagination').locator('button.item', { hasText: /\d/ }).nth(index)),
  ...[0, 1, 2].map((index) => frame(page, 'cr-chart').locator('svg text').nth(index)),
];
const read = async (page: Page, dir: 'ltr' | 'rtl') => {
  await page.goto(dir === 'rtl' ? '/captures?dir=rtl' : '/captures');
  await page.waitForTimeout(1500);
  return Promise.all(targets(page).map(seen));
};

test('display: numbers, amounts, signs, units and dates read the same right to left', async ({ page }) => {
  const ltr = await read(page, 'ltr');
  expect(ltr.every((text) => /\d/.test(text))).toBe(true);
  expect(await read(page, 'rtl')).toEqual(ltr);
});

test('input: date, time and card are typed left to right, aligned to the right; quantity stays centered', async ({ page }) => {
  await page.goto('/captures?dir=rtl');
  const aligns = { 'cr-date-picker--m': 'end', 'cr-time-picker--m': 'end', 'cr-card-input--m': 'end', 'cr-quantity--m': 'center' };
  for (const [name, align] of Object.entries(aligns)) {
    const input = frame(page, name).locator(name === 'cr-card-input--m' ? 'input[inputmode="numeric"]' : 'input').first();
    expect(await input.evaluate((el) => [getComputedStyle(el).direction, getComputedStyle(el).textAlign]), name).toEqual(['ltr', align]);
  }
});

test('the one-time code fills from left to right', async ({ page }) => {
  await page.goto('/captures?dir=rtl');
  const cells = frame(page, 'cr-otp--m').locator('.box');
  expect((await cells.first().boundingBox())!.x).toBeLessThan((await cells.last().boundingBox())!.x);
});

test('calendar: the first day of the week is on the right', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  await page.locator('cr-date-picker[name="delivery"]').getByRole('button', { name: /date/ }).click();
  const days = page.getByRole('dialog', { name: 'Choisir une date' }).getByRole('columnheader');
  await expect(days.first()).toHaveText('lun.');
  expect((await days.first().boundingBox())!.x).toBeGreaterThan((await days.last().boundingBox())!.x);
});
