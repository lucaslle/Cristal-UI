import { expect, skipOn, test, type Page } from './fixtures';
import { action, checkMenuKeys, menu } from './context-menu-keys';

test.use({ hasTouch: true });
skipOn(['firefox', 'webkit'], "l'outil de test ne simule un doigt tenu ou qui glisse que dans Chromium (protocole CDP)");

/** Un doigt posé au centre de la ligne, tenu hold ms, en glissant de slide px vers le bas s'il le faut. */
const press = async (page: Page, testId: string, hold: number, slide = 0) => {
  await page.getByTestId(testId).scrollIntoViewIfNeeded();
  const box = (await page.getByTestId(testId).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 1; step <= 4 && slide; step++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (slide * step) / 4 }] });
  await page.waitForTimeout(hold);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
};

test.beforeEach(async ({ page }) => {
  await page.goto('/outils');
});

test('a long press opens the menu under the finger, without activating the row or selecting text', async ({ page }) => {
  await press(page, 'ligne 3', 600);
  await expect(action(page, 'Ouvrir')).toBeFocused();
  await expect(page.getByRole('menu')).toHaveCount(1);
  await page.waitForTimeout(300);
  await expect(page.getByTestId('clicked')).toHaveText('');
  expect(await page.evaluate(() => getSelection()?.toString() ?? '')).toBe('');
});

test('a short tap is an ordinary tap', async ({ page }) => {
  await press(page, 'ligne 3', 150);
  await expect(page.getByTestId('clicked')).toHaveText('ligne 3');
  await page.waitForTimeout(500);
  await expect(menu(page)).toBeHidden();
});

test('a slide never opens the menu (SC-005)', async ({ page }) => {
  for (let trial = 0; trial < 20; trial++) {
    await press(page, 'ligne 2', 600, 40);
    await expect(menu(page)).toBeHidden();
  }
});

test('opened by a long press, the menu answers the keys like cr-menu (SC-003)', async ({ page }) => {
  await checkMenuKeys(page, page.getByTestId('ligne 3'), 'ligne 3', () => press(page, 'ligne 3', 600));
});
