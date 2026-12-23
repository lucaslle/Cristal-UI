import type { Page } from '../fixtures';

/** Les 19 champs de formulaire : capturés en s, m et l. */
export const FIELDS = [
  'cr-input', 'cr-textarea', 'cr-select', 'cr-search', 'cr-checkbox', 'cr-switch', 'cr-radio-group', 'cr-segmented',
  'cr-slider', 'cr-rating', 'cr-quantity', 'cr-otp', 'cr-date-picker', 'cr-file-upload', 'cr-tag-input', 'cr-card-input', 'cr-date-range', 'cr-time-picker', 'cr-date-time',
];

/** Parties d'un parent : elles sont dans le cadre de leur parent. */
export const PARTS: Record<string, string> = {
  'cr-accordion-item': 'cr-accordion',
  'cr-grid-item': 'cr-grid-layout',
  'cr-step': 'cr-stepper',
  'cr-tab-panel': 'cr-segmented',
  'cr-sidebar-group': 'cr-sidebar',
  'cr-description-item': 'cr-description-list',
  'cr-tree-item': 'cr-tree',
  'cr-timeline-item': 'cr-timeline',
  'cr-carousel-item': 'cr-carousel',
  'cr-panel': 'cr-panel-group',
};

/** Sans état fermé visible : capturés seulement ouverts, dans overlays.spec.ts. */
export const OPENED_ONLY = ['cr-dialog', 'cr-drawer', 'cr-command-palette', 'cr-toaster'];

export type Theme = 'light' | 'dark';

/**
 * La page des captures, figée : heure fixe, tirages aléatoires toujours les mêmes (météo, fonds), thème posé,
 * polices chargées (page.goto attend l'hydratation).
 */
export const open = async (page: Page, theme: Theme, dir: 'ltr' | 'rtl' = 'ltr') => {
  await page.clock.setFixedTime(new Date('2026-06-15T10:00:00'));
  await page.addInitScript(() => {
    let seed = 42;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  });
  await page.goto(dir === 'rtl' ? '/captures?dir=rtl' : '/captures');
  if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
  await page.evaluate(() => document.fonts.ready);
  // Le récapitulatif des erreurs prend le focus après son affichage, ce qui fait défiler la page : on attend qu'il l'ait.
  await page.waitForFunction(() => document.activeElement?.localName === 'cr-error-summary');
};

export const frames = (page: Page) => page.locator('[data-capture]').evaluateAll((all) => all.map((el) => el.getAttribute('data-capture')!));
