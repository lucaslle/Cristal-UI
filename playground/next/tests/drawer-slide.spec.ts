import { expect, skipOn, test } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

const slide = async (page: import('@playwright/test').Page, action: () => Promise<void>) => {
  await page.evaluate(() => {
    const log: number[] = ((window as any).drawerX = []);
    const start = performance.now();
    const tick = () => {
      const panel = document.querySelector('cr-drawer')?.shadowRoot?.querySelector('dialog');
      const box = panel?.getBoundingClientRect();
      if (box?.width) log.push(Math.round(box.left));
      if (performance.now() - start < 700) requestAnimationFrame(tick);
    };
    tick();
  });
  await action();
  await page.waitForTimeout(800);
  return (await page.evaluate(() => (window as any).drawerX)) as number[];
};

test('the drawer slides in from its edge', async ({ page }) => {
  const width = page.viewportSize()!.width;
  const opening = await slide(page, () => page.getByRole('button', { name: 'Filtres' }).click());
  const shown = opening.filter((x) => x < width);
  expect(shown.length).toBeGreaterThan(3);
  expect(shown[0]).toBeGreaterThan(shown[shown.length - 1]);
  expect(shown).toEqual([...shown].sort((a, b) => b - a));
});

test.describe('closing', () => {
  skipOn(['firefox', 'webkit'], "la propriété CSS overlay, qui garde un dialog affiché pendant sa sortie, n'existe que dans Chromium : ailleurs le tiroir se ferme d'un coup");

  test('the drawer slides back out when it closes', async ({ page }) => {
    const width = page.viewportSize()!.width;
    await slide(page, () => page.getByRole('button', { name: 'Filtres' }).click());
    const closing = await slide(page, () => page.keyboard.press('Escape'));
    const leaving = closing.filter((x) => x < width);
    expect(leaving.length).toBeGreaterThan(3);
    expect(leaving).toEqual([...leaving].sort((a, b) => a - b));
    await expect(page.getByRole('dialog', { name: 'Filtres' })).toBeHidden();
  });
});

test('reduced motion: the drawer appears without sliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const opening = await slide(page, () => page.getByRole('button', { name: 'Filtres' }).click());
  const shown = [...new Set(opening.filter((x) => x < page.viewportSize()!.width))];
  expect(shown).toHaveLength(1);
});
