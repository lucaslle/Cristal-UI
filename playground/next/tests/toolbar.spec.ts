import { expect, test, type Page } from './fixtures';

const bar = (page: Page, testId = 'toolbar') => page.getByTestId(testId);
const control = (page: Page, name: string, testId = 'toolbar') => bar(page, testId).getByRole('button', { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto('/outils');
});

test('a named, oriented toolbar that is a single Tab stop (SC-001)', async ({ page }) => {
  await expect(page.getByRole('toolbar', { name: 'Mise en forme', exact: true })).toHaveAttribute('aria-orientation', 'horizontal');
  await page.getByLabel('Avant la barre').focus();
  await page.keyboard.press('Tab');
  await expect(control(page, 'Gras')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Après la barre')).toBeFocused();
});

test('arrows loop, Home and End reach the ends, disabled controls and dividers are skipped', async ({ page }) => {
  await control(page, 'Gras').focus();
  for (const name of ['Italique', 'Aligner à gauche', 'Centrer', 'Insérer', 'Gras']) {
    await page.keyboard.press('ArrowRight');
    await expect(control(page, name)).toBeFocused();
  }
  await page.keyboard.press('ArrowLeft');
  await expect(control(page, 'Insérer')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(control(page, 'Gras')).toBeFocused();
  await page.keyboard.press('End');
  await expect(control(page, 'Insérer')).toBeFocused();
});

test('coming back with Tab or Shift+Tab focuses the last focused control', async ({ page }) => {
  await control(page, 'Gras').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(control(page, 'Aligner à gauche')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Après la barre')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(control(page, 'Aligner à gauche')).toBeFocused();
});

test('a menu in the toolbar keeps its keys, and Escape gives the focus back to its button', async ({ page }) => {
  await control(page, 'Gras').focus();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowDown');
  const menu = page.getByRole('menu', { name: 'Insérer' });
  await expect(menu.getByRole('menuitem', { name: 'Image' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(menu.getByRole('menuitem', { name: 'Image' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(control(page, 'Insérer')).toBeFocused();
});

test('a segmented control keeps its own arrows', async ({ page }) => {
  await control(page, 'Actualiser', 'toolbar-segmented').focus();
  await page.keyboard.press('ArrowRight');
  await expect(bar(page, 'toolbar-segmented').getByRole('radio', { name: 'Semaine' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(bar(page, 'toolbar-segmented').getByRole('radio', { name: 'Mois' })).toBeFocused();
});

test('a vertical toolbar moves with up and down', async ({ page }) => {
  await expect(bar(page, 'toolbar-vertical')).toHaveAttribute('aria-orientation', 'vertical');
  await control(page, 'Crayon', 'toolbar-vertical').focus();
  await page.keyboard.press('ArrowDown');
  await expect(control(page, 'Gomme', 'toolbar-vertical')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(control(page, 'Gomme', 'toolbar-vertical')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(control(page, 'Pipette', 'toolbar-vertical')).toBeFocused();
});

test('a toolbar whose controls are all disabled is no Tab stop', async ({ page }) => {
  await control(page, 'Pipette', 'toolbar-vertical').focus();
  await page.keyboard.press('Tab');
  await expect(control(page, 'Copier le lien', 'toolbar-dynamic')).toBeFocused();
});

test('added controls are walked, and removing the last focused one makes the first the Tab stop again', async ({ page }) => {
  await page.getByTestId('toggle-extra').click();
  await control(page, 'Copier le lien', 'toolbar-dynamic').focus();
  await page.keyboard.press('ArrowRight');
  await expect(control(page, 'Envoyer', 'toolbar-dynamic')).toBeFocused();
  await page.getByTestId('toggle-extra').click();
  await expect(control(page, 'Envoyer', 'toolbar-dynamic')).toHaveCount(0);
  await page.getByTestId('toggle-extra').focus();
  await page.keyboard.press('Shift+Tab');
  await expect(control(page, 'Copier le lien', 'toolbar-dynamic')).toBeFocused();
});

test('a toolbar wider than its container wraps and keeps its order', async ({ page }) => {
  const top = (name: string) => control(page, name, 'toolbar-narrow').evaluate((el) => el.getBoundingClientRect().top);
  expect(await top('Barré')).toBeGreaterThan(await top('Gras'));
  await control(page, 'Gras', 'toolbar-narrow').focus();
  for (const name of ['Italique', 'Souligné', 'Barré']) {
    await page.keyboard.press('ArrowRight');
    await expect(control(page, name, 'toolbar-narrow')).toBeFocused();
  }
});

test('a toolbar without a label warns in the console', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  await page.goto('/outils');
  expect(warnings.some((text) => text.includes('cr-toolbar'))).toBe(true);
});
