import { expect, test, type Page } from './fixtures';

const node = (page: Page, name: string, testId = 'tree') => page.getByTestId(testId).getByRole('treeitem', { name, exact: true });
const press = async (page: Page, ...keys: string[]) => {
  for (const key of keys) await page.keyboard.press(key);
};

test.beforeEach(async ({ page }) => {
  await page.goto('/donnees');
});

test('the tree is a single Tab stop; it comes back on the selected node', async ({ page }) => {
  await page.getByLabel("Avant l'arbre").focus();
  await press(page, 'Tab');
  await expect(node(page, 'Informatique')).toBeFocused();
  await press(page, 'Tab');
  await expect(page.getByLabel("Après l'arbre")).toBeFocused();
  await page.getByTestId('tree-set').click();
  await expect(node(page, 'Écrans')).toHaveAttribute('aria-selected', 'true');
  await page.getByLabel("Après l'arbre").focus();
  await press(page, 'Shift+Tab');
  await expect(node(page, 'Écrans')).toBeFocused();
});

test('arrows, Home, End and letters move among visible nodes, disabled ones included (FR-011, FR-016)', async ({ page }) => {
  await node(page, 'Informatique').focus();
  for (const [key, name] of [['ArrowDown', 'Ordinateurs'], ['ArrowDown', 'Portables'], ['End', 'Loisirs'], ['ArrowUp', 'Maison'], ['ArrowUp', 'Accessoires'], ['Home', 'Informatique'], ['l', 'Loisirs'], ['t', 'Tablettes']]) {
    await press(page, key);
    await expect(node(page, name)).toBeFocused();
    await page.waitForTimeout(key.length === 1 ? 600 : 0);
  }
});

test('right arrow opens a branch then enters it; left arrow closes it or goes up', async ({ page }) => {
  await node(page, 'Maison').focus();
  await press(page, 'ArrowRight');
  await expect(node(page, 'Maison')).toHaveAttribute('aria-expanded', 'true');
  await expect(node(page, 'Maison')).toBeFocused();
  await press(page, 'ArrowRight');
  await expect(node(page, 'Cuisine')).toBeFocused();
  await press(page, 'ArrowLeft');
  await expect(node(page, 'Maison')).toBeFocused();
  await press(page, 'ArrowLeft');
  await expect(node(page, 'Maison')).toHaveAttribute('aria-expanded', 'false');
  await expect(node(page, 'Cuisine')).toHaveCount(0);
});

test('* opens all sibling branches', async ({ page }) => {
  await node(page, 'Maison').focus();
  await press(page, '*');
  for (const name of ['Maison', 'Loisirs']) await expect(node(page, name)).toHaveAttribute('aria-expanded', 'true');
  await expect(node(page, 'Accessoires')).toHaveAttribute('aria-expanded', 'false');
});

test('a level 3 node is reached and selected with the keyboard alone (SC-003, FR-012)', async ({ page }) => {
  await page.getByLabel("Avant l'arbre").focus();
  await press(page, 'Tab', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter');
  const laptops = node(page, 'Fixes');
  await expect(laptops).toHaveAttribute('aria-selected', 'true');
  await expect(laptops).toHaveAttribute('aria-level', '3');
  await expect(laptops).toHaveAttribute('aria-posinset', '2');
  await expect(laptops).toHaveAttribute('aria-setsize', '3');
  await expect(page.getByTestId('tree').locator('[aria-selected="true"]')).toHaveCount(1);
  await expect(page.getByTestId('tree-value')).toHaveText('desktops');
  await press(page, 'ArrowUp', ' ');
  await expect(page.getByTestId('tree-value')).toHaveText('laptops');
});

test('closing a branch around the focused node gives the focus to the branch', async ({ page }) => {
  await node(page, 'Tablettes').click();
  await node(page, 'Ordinateurs').locator('.toggle').click();
  await expect(node(page, 'Ordinateurs')).toBeFocused();
  await expect(node(page, 'Tablettes')).toHaveCount(0);
});

test('a disabled node is reached but never selected', async ({ page }) => {
  await node(page, 'Accessoires').focus();
  await press(page, 'Enter');
  await expect(node(page, 'Accessoires')).toHaveAttribute('aria-disabled', 'true');
  await expect(node(page, 'Accessoires')).toHaveAttribute('aria-selected', 'false');
  await expect(page.getByTestId('tree-value')).toHaveText('');
});

test('a value set by the code selects without a signal (FR-014)', async ({ page }) => {
  await page.getByTestId('tree-set').click();
  await expect(node(page, 'Écrans')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByTestId('tree-value')).toHaveText('');
});

test('an empty tree says so, in the page language', async ({ page }) => {
  await expect(page.getByTestId('tree-empty')).toHaveText('Aucun élément');
  await expect(page.getByTestId('tree-en')).toHaveText('No items');
});

test('a tree without a label warns in the console', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  await page.goto('/donnees');
  expect(warnings.some((text) => text.includes('cr-tree'))).toBe(true);
});
