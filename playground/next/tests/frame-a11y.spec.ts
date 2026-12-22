import AxeBuilder from '@axe-core/playwright';
import { expect, motionDone, test, type Page } from './fixtures';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Chaque état du cadre : la page, la largeur, puis ce qu'on y fait avant l'audit. */
const states: Record<string, { url: string; width: number; act?: (page: Page) => Promise<unknown> }> = {
  dépliée: { url: '/cadre?page=expediees', width: 1280 },
  repliée: { url: '/cadre?replie=1', width: 1280, act: (page) => page.getByRole('link', { name: 'Catalogue' }).hover() },
  'groupe replié ouvert': { url: '/cadre?replie=1', width: 1280, act: (page) => page.getByTestId('orders').getByRole('button', { name: 'Commandes' }).click() },
  'panneau ouvert': { url: '/cadre', width: 375, act: (page) => page.getByRole('banner').getByRole('button', { name: 'Menu' }).click() },
  'menu de compte ouvert': { url: '/cadre', width: 1280, act: (page) => page.getByRole('button', { name: 'Compte de Mia Laurent' }).click() },
};

for (const [name, state] of Object.entries(states)) {
  for (const theme of ['light', 'dark']) {
    test(`no axe violation, ${name}, ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: state.width, height: 800 });
      await page.goto(state.url);
      if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
      await state.act?.(page);
      await motionDone(page);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
}
