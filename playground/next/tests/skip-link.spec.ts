import { expect, test } from './fixtures';

/** Élément focalisé, en traversant les shadow roots. */
const focused = (page: import('./fixtures').Page) =>
  page.evaluate(() => {
    let element = document.activeElement;
    while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement;
    return element ? `${element.localName}${element.getAttribute('data-testid') ? `#${element.getAttribute('data-testid')}` : ''} ${(element.textContent ?? '').trim().slice(0, 30)}` : '';
  });

test('hidden until the first Tab, then visible above the top bar with enough contrast', async ({ page }) => {
  await page.goto('/cadre');
  const link = page.getByRole('link', { name: 'Aller au contenu' });
  const box = () => link.evaluate((a) => a.getBoundingClientRect().toJSON() as DOMRect);
  const hidden = await box();
  expect(hidden.width <= 1 || hidden.height <= 1 || hidden.bottom <= 0).toBe(true);
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  const shown = await box();
  expect(shown.width).toBeGreaterThan(20);
  expect(shown.top).toBeGreaterThanOrEqual(0);
  const onTop = await link.evaluate((a) => {
    const rect = a.getBoundingClientRect();
    let hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    while (hit?.shadowRoot) {
      const inner = hit.shadowRoot.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (!inner || inner === hit) break;
      hit = inner;
    }
    return hit === a || a.contains(hit);
  });
  expect(onTop).toBe(true);
  const contrast = await link.evaluate((a) => {
    // Couleur calculée lue en pixels : les tokens sont en oklch.
    const rgb = (color: string) => {
      const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const lum = ([r, g, b]: number[]) => [r, g, b].map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const style = getComputedStyle(a);
    const [l1, l2] = [lum(rgb(style.color)), lum(rgb(style.backgroundColor))].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
});

test('Tab then Enter reaches the main content, and the next Tab starts from there', async ({ page }) => {
  await page.goto('/cadre');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('main')).toBeFocused();
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('a Voir le tableau');
});

test('the text follows the page language and can be replaced; a missing target warns and does nothing', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  await page.goto('/cadre');
  const skip = page.locator('cr-skip-link');
  await page.evaluate(() => document.documentElement.setAttribute('lang', 'en'));
  await skip.evaluate((el) => el.setAttribute('target', 'absent'));
  await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveCount(1);
  await skip.evaluate((el) => el.setAttribute('label', 'Aller aux commandes'));
  await expect(page.getByRole('link', { name: 'Aller aux commandes' })).toHaveCount(1);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  expect(await focused(page)).toContain('Aller aux commandes');
  expect(warnings.join('\n')).toContain('absent');
});
