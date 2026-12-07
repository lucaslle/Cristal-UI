import { expect, test } from './fixtures';
import { firstRender, watchFirstRender } from './first-render';

const collapse = (page: import('./fixtures').Page) => page.getByTestId('sidebar').getByRole('button', { name: /(Replier|Déplier) la navigation/ });
const width = (page: import('./fixtures').Page, testId: string) => page.getByTestId(testId).evaluate((el) => Math.round(el.getBoundingClientRect().width));
/** Texte de l'infobulle de la barre, si elle est affichée. */
const tooltip = (page: import('./fixtures').Page) =>
  page.getByTestId('sidebar').evaluate((el) => {
    const tip = el.shadowRoot!.querySelector<HTMLElement>('[part~="tooltip"]');
    return tip?.matches(':popover-open') ? tip.textContent : null;
  });

test('the collapse button leaves only the icons, gives the room to the content, and announces its state', async ({ page }) => {
  await page.goto('/cadre');
  const [sidebar, main] = [await width(page, 'sidebar'), await width(page, 'main')];
  await expect(collapse(page)).toHaveAccessibleName('Replier la navigation');
  await expect(collapse(page)).toHaveAttribute('aria-expanded', 'true');
  await collapse(page).click();
  await expect(collapse(page)).toHaveAccessibleName('Déplier la navigation');
  await expect(collapse(page)).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => width(page, 'sidebar')).toBe(56);
  expect(await width(page, 'main')).toBe(main + sidebar - 56);
  await expect(page.getByTestId('status')).toContainText('Repliée : true');
  await collapse(page).click();
  await expect.poll(() => width(page, 'sidebar')).toBe(sidebar);
  await expect(page.getByTestId('status')).toContainText('Repliée : false');
});

test('collapsed, a section keeps its name and shows it in a tooltip on hover and focus; no icon gives its initial', async ({ page }) => {
  await page.goto('/cadre?replie=1');
  const catalogue = page.getByRole('link', { name: 'Catalogue' });
  await expect(catalogue).toHaveAccessibleName('Catalogue');
  await catalogue.hover();
  await expect.poll(() => tooltip(page)).toBe('Catalogue');
  await page.keyboard.press('Escape');
  await expect.poll(() => tooltip(page)).toBeNull();
  await page.getByRole('link', { name: 'Clients' }).focus();
  await expect.poll(() => tooltip(page)).toBe('Clients');
  const initial = await page.getByRole('link', { name: 'Réglages' }).evaluate((link) => getComputedStyle(link, '::before').content);
  expect(initial).toBe('"R"');
});

test('collapsed, a group shows its sub-sections in a floating panel; Escape closes it and gives focus back', async ({ page }) => {
  await page.goto('/cadre?replie=1');
  const header = page.getByTestId('orders').getByRole('button', { name: 'Commandes' });
  await header.focus();
  await expect.poll(() => tooltip(page)).toBe('Commandes');
  await page.keyboard.press('Enter');
  await expect(header).toHaveAttribute('aria-expanded', 'true');
  const current = page.getByRole('link', { name: 'En cours' });
  await expect(current).toBeVisible();
  const [icon, panel] = await Promise.all([header.boundingBox(), current.boundingBox()]);
  expect(panel!.x).toBeGreaterThanOrEqual(icon!.x + icon!.width);
  await page.keyboard.press('Tab');
  await expect(current).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(current).toBeHidden();
  await expect(header).toBeFocused();
  await header.click();
  await expect(current).toBeVisible();
  await page.getByTestId('main').click({ position: { x: 400, y: 300 } });
  await expect(current).toBeHidden();
});

test('a collapsed state given at load shows from the first render', async ({ page }) => {
  await watchFirstRender(page);
  await page.goto('/cadre?replie=1');
  expect(await firstRender(page, 'sidebar')).toMatchObject({ width: 56 });
});

test('on a narrow screen, collapsed has no effect: the panel is complete', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/cadre?replie=1');
  await page.getByRole('banner').getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('link', { name: 'Tableau de bord' })).toBeVisible();
  expect(await page.getByRole('link', { name: 'Tableau de bord' }).evaluate((link) => link.getBoundingClientRect().width)).toBeGreaterThan(150);
  await expect(collapse(page)).toBeHidden();
});
