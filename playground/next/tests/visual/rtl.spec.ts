import { expect, test } from '../fixtures';
import { frames, open } from './capture';

/** Spec 010 : chaque cadre lu de droite à gauche a sa référence, en thème clair (le miroir est vérifié par rtl-mirror.spec.ts). */
test('every component matches its right-to-left reference', async ({ page }) => {
  test.setTimeout(240_000);
  await open(page, 'light', 'rtl');
  for (const name of await frames(page)) {
    await expect.soft(page.locator(`[data-capture="${name}"]`)).toHaveScreenshot(`${name}--rtl.png`);
  }
});
