import { expect, test } from './fixtures';
import { firstRender, watchFirstRender } from './first-render';

test('the sidebar is a named navigation that announces the current page, not by colour alone', async ({ page }) => {
  await page.goto('/cadre');
  const nav = page.getByRole('navigation', { name: 'Navigation principale' });
  await expect(nav).toBeVisible();
  // Les rubriques sont dans la page (light DOM), pas dans le nav du shadow DOM : on les cherche depuis la barre.
  const links = page.getByTestId('sidebar');
  const current = links.getByRole('link', { name: 'Tableau de bord' });
  await expect(current).toHaveAttribute('aria-current', 'page');
  const look = (name: string) =>
    links.getByRole('link', { name }).evaluate((link) => {
      const style = getComputedStyle(link);
      return `${style.backgroundColor} ${style.boxShadow} ${style.borderInlineStartWidth} ${style.fontWeight}`;
    });
  expect(await look('Tableau de bord')).not.toBe(await look('Catalogue'));
});

test('two links marked current: only the first stays, with a console warning', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  await page.goto('/cadre');
  await page.getByTestId('sidebar').evaluate((sidebar) => sidebar.querySelector('a[href*="catalogue"]')!.setAttribute('aria-current', 'page'));
  await expect(page.locator('cr-sidebar a[aria-current="page"]')).toHaveCount(1);
  await expect(page.locator('cr-sidebar a[aria-current="page"]')).toHaveText('Tableau de bord');
  expect(warnings.join('\n')).toContain('aria-current');
});

test('a current sub-section opens its group from the first render, without a later change', async ({ page }) => {
  await watchFirstRender(page);
  await page.goto('/cadre?page=expediees');
  expect(await firstRender(page, 'orders')).toMatchObject({ open: true });
  const header = page.getByTestId('orders').getByRole('button', { name: 'Commandes' });
  await expect(header).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'Expédiées' })).toBeVisible();
});

test('a group opens and closes with Enter and Space, and announces its state', async ({ page }) => {
  await page.goto('/cadre');
  const header = page.getByTestId('orders').getByRole('button', { name: 'Commandes' });
  await expect(header).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('link', { name: 'En cours' })).toBeHidden();
  await header.focus();
  await page.keyboard.press('Enter');
  await expect(header).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'En cours' })).toBeVisible();
  await page.keyboard.press(' ');
  await expect(header).toHaveAttribute('aria-expanded', 'false');
  await header.click();
  await expect(header).toHaveAttribute('aria-expanded', 'true');
});

test('Tab goes through every visible section and group header in order, with a visible focus', async ({ page }) => {
  await page.goto('/cadre');
  await page.keyboard.press('Shift');
  await page.getByRole('link', { name: 'Tableau de bord' }).focus();
  const names: string[] = [];
  for (let step = 0; step < 5; step++) {
    const focused = await page.evaluate(() => {
      let element = document.activeElement;
      while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement;
      const style = getComputedStyle(element!);
      return { name: (element!.textContent ?? '').trim(), outline: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 };
    });
    names.push(focused.name);
    expect(focused.outline, focused.name).toBe(true);
    await page.keyboard.press('Tab');
  }
  expect(names).toEqual(['Tableau de bord', 'Commandes', 'Catalogue', 'Clients', 'Réglages']);
});

test('sections are real links: Ctrl+click opens a new tab', async ({ page, context }) => {
  await page.goto('/cadre');
  const opened = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Catalogue' }).click({ modifiers: ['ControlOrMeta'] });
  expect((await opened).url()).toContain('/cadre?page=catalogue');
});
