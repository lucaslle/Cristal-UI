import { expect, test } from './fixtures';

const account = (page: import('./fixtures').Page) => page.getByRole('button', { name: 'Compte de Mia Laurent' });

test('a banner with the title first, then the actions and the account, vertically aligned', async ({ page }) => {
  await page.goto('/cadre');
  const banner = page.getByRole('banner');
  await expect(banner).toBeVisible();
  const boxes = await page.getByTestId('topbar').evaluate((bar) => {
    const part = (name: string) => bar.shadowRoot!.querySelector(`[part~="${name}"]`)!.getBoundingClientRect();
    return ['title', 'actions', 'user'].map((name) => ({ left: part(name).left, middle: part(name).top + part(name).height / 2 }));
  });
  expect(boxes[0].left).toBeLessThan(boxes[1].left);
  expect(boxes[1].left).toBeLessThan(boxes[2].left);
  for (const box of boxes) expect(Math.abs(box.middle - boxes[0].middle)).toBeLessThanOrEqual(1);
});

test('the top bar stays at the top when the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 400 });
  await page.goto('/cadre');
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  expect(await page.getByTestId('topbar').evaluate((bar) => bar.getBoundingClientRect().top)).toBe(0);
});

test('the account button opens the account menu with the menu keyboard, and reports the chosen action', async ({ page }) => {
  await page.goto('/cadre');
  await expect(account(page)).toHaveAttribute('aria-haspopup', 'menu');
  await expect(account(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByTestId('account').locator('cr-avatar')).toBeVisible();
  await account(page).focus();
  await page.keyboard.press('ArrowDown');
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Profil' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('menuitem', { name: 'Se déconnecter' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expect(page.getByTestId('status')).toContainText('action : deconnexion');
  await account(page).click();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(account(page)).toBeFocused();
});

test('on a narrow screen the name gives way to the avatar, and the title is truncated without overlapping', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/cadre');
  const name = page.getByTestId('account').locator('span[slot="trigger"]');
  await expect(name).toBeHidden();
  await expect(page.getByTestId('account').locator('cr-avatar')).toBeVisible();
  const title = await page.getByTestId('topbar').evaluate((bar) => {
    const part = (name: string) => bar.shadowRoot!.querySelector(`[part~="${name}"]`)! as HTMLElement;
    return { truncated: part('title').scrollWidth > part('title').clientWidth, gap: part('actions').getBoundingClientRect().left - part('title').getBoundingClientRect().right };
  });
  expect(title.truncated).toBe(true);
  expect(title.gap).toBeGreaterThanOrEqual(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
