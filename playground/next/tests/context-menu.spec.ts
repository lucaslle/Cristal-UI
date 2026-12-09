import { expect, test } from './fixtures';
import { action, checkMenuKeys, menu } from './context-menu-keys';

test.beforeEach(async ({ page }) => {
  await page.goto('/outils');
  await page.evaluate(() => document.addEventListener('contextmenu', (event) => document.body.setAttribute('data-native', String(!event.defaultPrevented))));
});

test('a right click opens the menu at the pointer instead of the browser one', async ({ page }) => {
  const row = page.getByTestId('ligne 3');
  await row.scrollIntoViewIfNeeded();
  const box = (await row.boundingBox())!;
  await row.click({ button: 'right', position: { x: 30, y: 10 } });
  await expect(action(page, 'Ouvrir')).toBeFocused();
  await expect(page.locator('body')).toHaveAttribute('data-native', 'false');
  const panel = (await menu(page).boundingBox())!;
  expect(Math.abs(panel.x - (box.x + 30))).toBeLessThan(8);
  expect(Math.abs(panel.y - (box.y + 10))).toBeLessThan(8);
});

test('the Menu key and Shift+F10 open one menu against the focused row', async ({ page }) => {
  const row = page.getByTestId('ligne 2');
  for (const key of ['ContextMenu', 'Shift+F10']) {
    await row.focus();
    await page.keyboard.press(key);
    await expect(action(page, 'Ouvrir')).toBeFocused();
    await expect(page.getByRole('menu')).toHaveCount(1);
    const [rowBox, panel] = [(await row.boundingBox())!, (await menu(page).boundingBox())!];
    expect(panel.y).toBeGreaterThanOrEqual(rowBox.y + rowBox.height);
    await page.keyboard.press('Escape');
    await expect(row).toBeFocused();
  }
});

for (const [gesture, open] of [
  ['right click', (row: import('./fixtures').Locator) => row.click({ button: 'right' })],
  ['Menu key', async (row: import('./fixtures').Locator) => (await row.focus(), row.page().keyboard.press('ContextMenu'))],
  ['Shift+F10', async (row: import('./fixtures').Locator) => (await row.focus(), row.page().keyboard.press('Shift+F10'))],
] as const) {
  test(`opened by ${gesture}, the menu answers the keys like cr-menu (SC-003)`, async ({ page }) => {
    const row = page.getByTestId('ligne 3');
    await checkMenuKeys(page, row, 'ligne 3', () => open(row));
  });
}

test('a click elsewhere or a page scroll closes the menu without a choice', async ({ page }) => {
  const row = page.getByTestId('ligne 4');
  await row.click({ button: 'right' });
  await page.mouse.click(1, 1);
  await expect(menu(page)).toBeHidden();
  await row.click({ button: 'right' });
  await expect(menu(page)).toBeVisible();
  await page.mouse.wheel(0, 200);
  await expect(menu(page)).toBeHidden();
  await expect(page.getByTestId('picked')).toHaveText('');
});

test('the browser menu stays in a text field of the area', async ({ page }) => {
  await page.getByLabel('Note sur la commande').click({ button: 'right' });
  await expect(page.locator('body')).toHaveAttribute('data-native', 'true');
  await expect(menu(page)).toBeHidden();
});

test('nested areas: only the closest menu opens', async ({ page }) => {
  await page.getByTestId('comment').click({ button: 'right' });
  await expect(menu(page, 'Actions du commentaire').getByRole('menuitem', { name: 'Répondre' })).toBeFocused();
  await expect(menu(page)).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('picked')).toHaveText('reply · commentaire');
});

test('near the edges of the window, the menu stays fully visible', async ({ page }) => {
  const zone = (await page.getByTestId('zone').boundingBox())!;
  await page.setViewportSize({ width: Math.floor(zone.x + zone.width), height: 400 });
  const row = page.getByTestId('ligne 5');
  await row.evaluate((el) => el.scrollIntoView({ block: 'end' }));
  const box = (await row.boundingBox())!;
  await page.mouse.click(box.x + box.width - 5, box.y + box.height - 5, { button: 'right' });
  const panel = (await menu(page).boundingBox())!;
  expect(panel.x).toBeGreaterThanOrEqual(0);
  expect(panel.y).toBeGreaterThanOrEqual(0);
  expect(panel.x + panel.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(panel.y + panel.height).toBeLessThanOrEqual(400);
});

test('in English, the menu reads its own label', async ({ page }) => {
  await page.getByTestId('row-en').click({ button: 'right' });
  await page.keyboard.press('ArrowDown');
  await expect(menu(page, 'Order actions').getByRole('menuitem', { name: 'Delete' })).toBeFocused();
});

test('an area with nothing focusable warns in the console', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  await page.goto('/outils');
  expect(warnings.some((text) => text.includes('cr-context-menu'))).toBe(true);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('opens without movement, with the plain fade of cr-menu', async ({ page }) => {
    await page.getByTestId('ligne 1').click({ button: 'right' });
    await expect(action(page, 'Ouvrir')).toBeFocused();
    const names = await page.getByTestId('zone').evaluate((el) => el.shadowRoot!.getAnimations().map((animation) => (animation as CSSAnimation).animationName));
    expect(names.every((name) => name === 'cr-fade-in')).toBe(true);
  });
});
