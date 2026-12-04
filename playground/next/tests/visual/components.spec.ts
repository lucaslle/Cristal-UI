import { expect, test } from '../fixtures';
import { frames, open, type Theme } from './capture';

for (const theme of ['light', 'dark'] as Theme[]) {
  test(`every component matches its reference, ${theme} theme`, async ({ page }) => {
    test.setTimeout(240_000);
    await open(page, theme);
    // expect.soft : un passage liste tous les écarts, pas seulement le premier.
    for (const name of await frames(page)) {
      await expect.soft(page.locator(`[data-capture="${name}"]`)).toHaveScreenshot(`${name}--${theme}.png`);
    }
  });
}
