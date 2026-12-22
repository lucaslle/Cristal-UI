import { expect, skipOn, test } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

/** Bords gauches du tiroir, à chaque image pendant 700 ms. Sur une machine chargée le clic peut tarder : le relevé part quand le tiroir s'affiche. */
const slide = async (page: import('@playwright/test').Page, action: () => Promise<void>) => {
  const positions = page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const log: number[] = [];
        let start: number | undefined;
        const tick = () => {
          const box = document.querySelector('cr-drawer')?.shadowRoot?.querySelector('dialog')?.getBoundingClientRect();
          if (box?.width) {
            start ??= performance.now();
            log.push(Math.round(box.left));
          }
          if (start !== undefined && performance.now() - start > 700) resolve(log);
          else requestAnimationFrame(tick);
        };
        tick();
      }),
  );
  await action();
  return positions;
};

test('the drawer slides in from its edge', async ({ page }) => {
  const width = page.viewportSize()!.width;
  // Une machine chargée peut sauter toutes les images du glissement : on recommence alors sur une page neuve.
  await expect(async () => {
    await page.goto('/');
    const opening = await slide(page, () => page.getByRole('button', { name: 'Filtres' }).click());
    const shown = opening.filter((x) => x < width);
    expect(shown.length).toBeGreaterThan(3);
    expect(shown[0]).toBeGreaterThan(shown[shown.length - 1]);
    expect(shown).toEqual([...shown].sort((a, b) => b - a));
  }).toPass();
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
