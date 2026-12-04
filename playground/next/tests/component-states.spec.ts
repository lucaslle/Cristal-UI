import { expect, test, type Locator, type Page } from './fixtures';

const has = (locator: Locator, state: string) => locator.evaluate((el, state) => el.matches(`:state(${state})`), state);
const id = (page: Page, testId: string) => page.getByTestId(testId);
const isOpen = (locator: Locator) => expect.poll(() => has(locator, 'open'));

test.beforeEach(async ({ page }) => {
  await page.goto('/etats');
});

test('select, date picker and menu are open while their panel is, by mouse or keyboard, whatever closes it', async ({ page }) => {
  const select = id(page, 'cr-select');
  await select.getByRole('combobox').click();
  await isOpen(select).toBe(true);
  await page.getByRole('option', { name: 'France' }).click();
  await isOpen(select).toBe(false);

  const date = id(page, 'cr-date-picker');
  await date.getByRole('button', { name: /date/ }).click();
  await isOpen(date).toBe(true);
  await page.keyboard.press('Escape');
  await isOpen(date).toBe(false);

  const menu = id(page, 'panel-menu');
  await menu.getByRole('button', { name: 'Actions' }).focus();
  await page.keyboard.press('Enter');
  await isOpen(menu).toBe(true);
  await page.mouse.click(5, 5);
  await isOpen(menu).toBe(false);
});

test('panels opened by code are open too, and the state follows the open attribute', async ({ page }) => {
  for (const [button, panel] of [
    ['open-dialog', 'panel-dialog'],
    ['open-drawer', 'panel-drawer'],
    ['open-palette', 'panel-command-palette'],
  ]) {
    await id(page, button).click();
    await isOpen(id(page, panel)).toBe(true);
    await expect(id(page, panel)).toHaveAttribute('open');
    await page.keyboard.press('Escape');
    await isOpen(id(page, panel)).toBe(false);
    await expect(id(page, panel)).not.toHaveAttribute('open');
  }
  await id(page, 'open-popover').click();
  await isOpen(id(page, 'panel-popover')).toBe(true);
  await id(page, 'open-item').click();
  await isOpen(id(page, 'panel-accordion-item')).toBe(true);
});

test('popover by its trigger, hover card on hover, accordion item by its header', async ({ page }) => {
  const popover = id(page, 'panel-popover');
  await popover.getByRole('button', { name: 'Partager' }).click();
  await isOpen(popover).toBe(true);
  await page.keyboard.press('Escape');
  await isOpen(popover).toBe(false);

  const card = id(page, 'panel-hover-card');
  await card.getByRole('link').hover();
  await isOpen(card).toBe(true);
  await page.mouse.move(5, 5);
  await isOpen(card).toBe(false);

  const item = id(page, 'panel-accordion-item');
  await item.getByRole('button', { name: 'Livraison' }).click();
  await isOpen(item).toBe(true);
  await item.getByRole('button', { name: 'Livraison' }).click();
  await isOpen(item).toBe(false);
});

test('checkbox and switch are checked, an indeterminate checkbox is not', async ({ page }) => {
  for (const testId of ['binary-checkbox', 'binary-switch']) {
    const field = id(page, testId);
    expect(await has(field, 'checked')).toBe(false);
    await field.click();
    await expect.poll(() => has(field, 'checked'), testId).toBe(true);
    await expect(field).toHaveAttribute('checked');
  }
  const mixed = id(page, 'binary-indeterminate');
  expect(await has(mixed, 'indeterminate')).toBe(true);
  expect(await has(mixed, 'checked')).toBe(false);
});

test('buttons expose loading, disabled and pressed', async ({ page }) => {
  expect(await has(id(page, 'button-loading'), 'loading')).toBe(true);
  expect(await has(id(page, 'button-disabled'), 'disabled')).toBe(true);
  const toggle = id(page, 'button-toggle');
  expect(await has(toggle, 'pressed')).toBe(false);
  await toggle.click();
  await expect.poll(() => has(toggle, 'pressed')).toBe(true);
  await toggle.click();
  await expect.poll(() => has(toggle, 'pressed')).toBe(false);
});

test('a file dragged over the drop zone, and a grid item being moved', async ({ page }) => {
  const zone = id(page, 'drop-zone');
  const fire = (type: string) =>
    // Le champ de fichier natif couvre la zone : c'est lui qui reçoit le glisser.
    zone.locator('input[type="file"]').evaluate((el, type) => {
      const data = new DataTransfer();
      data.items.add(new File(['%PDF'], 'devis.pdf', { type: 'application/pdf' }));
      el.dispatchEvent(new DragEvent(type, { bubbles: true, composed: true, cancelable: true, dataTransfer: data }));
    }, type);
  await fire('dragenter');
  await fire('dragover');
  await expect.poll(() => has(zone, 'drag-over')).toBe(true);
  await fire('dragleave');
  await expect.poll(() => has(zone, 'drag-over')).toBe(false);

  const grid = id(page, 'grid');
  // Comme grid-layout.spec : grille à l'écran et éléments placés, sinon le pointeur tombe hors de la fenêtre.
  await grid.scrollIntoViewIfNeeded();
  await expect.poll(() => grid.locator('cr-grid-item').first().evaluate((el) => (el as HTMLElement).style.gridColumn)).not.toBe('');
  const box = (await grid.getByRole('button', { name: 'Déplacer Ventes' }).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 40, { steps: 5 });
  await expect.poll(() => has(grid, 'dragging')).toBe(true);
  await page.mouse.up();
  await expect.poll(() => has(grid, 'dragging')).toBe(false);
});
