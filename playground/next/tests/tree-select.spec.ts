import { expect, test, type Page } from './fixtures';

const node = (page: Page, name: string, testId = 'tree-multiple') => page.getByTestId(testId).getByRole('treeitem', { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto('/donnees');
});

test('checking a branch checks its enabled descendants; the parent becomes mixed (FR-013)', async ({ page }) => {
  await node(page, 'Ordinateurs').focus();
  await page.keyboard.press(' ');
  for (const name of ['Ordinateurs', 'Portables', 'Fixes', 'Tablettes']) await expect(node(page, name)).toHaveAttribute('aria-checked', 'true');
  await expect(node(page, 'Informatique')).toHaveAttribute('aria-checked', 'mixed');
  await expect(page.getByTestId('tree-multiple-value')).toHaveText('computers, laptops, desktops, tablets');
  await page.keyboard.press(' ');
  await expect(node(page, 'Informatique')).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('tree-multiple-value')).toHaveText('');
});

test('checking a branch skips its disabled descendants', async ({ page }) => {
  await node(page, 'Informatique').click();
  await expect(node(page, 'Informatique')).toHaveAttribute('aria-checked', 'true');
  await expect(node(page, 'Accessoires')).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('tree-multiple-value')).toHaveText('it, computers, laptops, desktops, tablets, screens');
});

test('a click on the chevron opens without selecting', async ({ page }) => {
  await node(page, 'Maison').locator('.toggle').click();
  await expect(node(page, 'Maison')).toHaveAttribute('aria-expanded', 'true');
  await expect(node(page, 'Maison')).toHaveAttribute('aria-checked', 'false');
  await expect(node(page, 'Cuisine')).toBeVisible();
});

test('a 500-node tree opens a branch of 99 children in under 100 ms', async ({ page }) => {
  const tree = page.getByTestId('tree-large');
  await tree.getByRole('treeitem', { name: 'Rayon 3' }).focus();
  const duration = await tree.evaluate(async (el) => {
    const row = el.shadowRoot!.activeElement as HTMLElement;
    const start = performance.now();
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    await new Promise<void>((resolve) => {
      const check = () => (el.shadowRoot!.querySelectorAll('[role="treeitem"]').length > 99 ? resolve() : requestAnimationFrame(check));
      check();
    });
    await new Promise((resolve) => requestAnimationFrame(resolve));
    return performance.now() - start;
  });
  expect(duration).toBeLessThan(100);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the server sends the tree with its open branches (FR-015)', async ({ page }) => {
    await page.goto('/donnees/serveur');
    const tree = page.getByRole('tree', { name: 'Catégories' });
    await expect(tree.getByRole('treeitem')).toHaveCount(9);
    await expect(tree.getByRole('treeitem', { name: 'Portables' })).toHaveAttribute('aria-level', '3');
  });
});
