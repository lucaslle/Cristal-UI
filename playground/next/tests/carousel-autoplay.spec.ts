import { expect, test, type Locator, type Page } from './fixtures';

const shown = (carousel: Locator) => carousel.locator('cr-carousel-item:not([inert])');
const STOP = 'Arrêter le défilement';

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto('/avances');
  await page.mouse.move(0, 0);
});

const auto = (page: Page) => page.getByTestId('carousel-auto');

test('the pause button comes first, and rotation announces nothing (US1-5)', async ({ page }) => {
  await expect(auto(page).locator('[aria-live]')).toHaveAttribute('aria-live', 'off');
  await page.getByTestId('carousel-set').focus();
  await page.keyboard.press('Tab');
  await expect(auto(page).getByRole('button', { name: STOP })).toBeFocused();
});

test('rotation moves every interval and wraps around', async ({ page }) => {
  await page.clock.runFor(3000);
  await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Soldes, 2 sur 3');
  await page.clock.runFor(3000);
  await page.clock.runFor(3000);
  await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Livraison offerte, 1 sur 3');
});

test('hover stops the rotation until the pointer leaves (US1-6)', async ({ page }) => {
  await auto(page).hover();
  await page.clock.runFor(6000);
  await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Livraison offerte, 1 sur 3');
  await page.mouse.move(0, 0);
  await page.clock.runFor(3000);
  await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Soldes, 2 sur 3');
});

test('keyboard focus stops the rotation for good, until the button (US1-6)', async ({ page }) => {
  await page.getByTestId('carousel-set').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await page.clock.runFor(6000);
  await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Livraison offerte, 1 sur 3');
  await expect(auto(page).getByRole('button', { name: STOP })).toHaveAttribute('aria-pressed', 'true');
});

test('a pause from the button lasts until the next click (FR-010)', async ({ page }) => {
  const toggle = auto(page).getByRole('button', { name: STOP });
  await toggle.click();
  await page.mouse.move(0, 0);
  await page.clock.runFor(6000);
  await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Livraison offerte, 1 sur 3');
  await toggle.click();
  await page.mouse.move(0, 0);
  await page.clock.runFor(3000);
  await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Soldes, 2 sur 3');
  await expect(auto(page).locator('[aria-live]')).toHaveAttribute('aria-live', 'off');
});

test('a hidden tab stops the rotation', async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(6000);
  await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Livraison offerte, 1 sur 3');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('rotation never starts and slides change without sliding (US1-7, SC-002)', async ({ page }) => {
    await page.clock.runFor(6000);
    await expect(shown(auto(page))).toHaveAttribute('aria-label', 'Livraison offerte, 1 sur 3');
    await expect(auto(page).getByRole('button', { name: STOP })).toHaveAttribute('aria-pressed', 'true');
    const moved = await page.getByTestId('carousel').evaluate((carousel) => {
      const next = carousel.shadowRoot!.querySelector<HTMLButtonElement>('[part="next"]')!;
      const viewport = carousel.shadowRoot!.querySelector<HTMLElement>('[part="viewport"]')!;
      next.click();
      return viewport.scrollLeft / viewport.clientWidth;
    });
    expect(moved).toBe(1);
  });
});
