import { test as base, type Page } from '@playwright/test';

export { expect } from '@playwright/test';
export type { Locator, Page } from '@playwright/test';

/** Vrai quand React a hydraté la page et que chaque composant Cristal est défini et rendu. */
const ready = () =>
  document.documentElement.hasAttribute('data-hydrated') &&
  [...document.querySelectorAll('*')].every((el) => !el.localName.startsWith('cr-') || (customElements.get(el.localName) !== undefined && el.classList.contains('hydrated')));

/**
 * page.goto attend que la page soit prête. Un clic ou une touche envoyés pendant l'hydratation se perdent :
 * sur une machine chargée (CI), les composants ne sont définis qu'une à deux secondes après l'événement load.
 */
export const test = base.extend({
  page: async ({ page, javaScriptEnabled, browserName }, use) => {
    // Firefox s'arrête quand l'outil de test, puis axe dans la page, lisent cette propriété du même élément
    // (https://bugzilla.mozilla.org/show_bug.cgi?id=2090055). Sans elle, axe lit l'attribut aria-labelledby.
    if (browserName === 'firefox') await page.addInitScript(() => delete (Element.prototype as Partial<Element>).ariaLabelledByElements);
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      if (javaScriptEnabled !== false) await page.waitForFunction(ready);
      return response;
    };
    await use(page);
  },
});

/** Attend la fin des animations, shadow DOM compris : un audit axe lancé pendant un fondu mesure des couleurs de passage. */
export const motionDone = (page: Page) =>
  page.waitForFunction(() => {
    const running = (root: Document | ShadowRoot): boolean =>
      root.getAnimations().some((animation) => animation.playState === 'running' && animation.effect?.getComputedTiming().endTime !== Infinity) ||
      [...root.querySelectorAll('*')].some((el) => !!el.shadowRoot && running(el.shadowRoot));
    return !running(document);
  });

/**
 * Écarte un test, un describe ou un fichier dans un moteur. La raison relève du navigateur ou de l'outil de test,
 * jamais d'un défaut de Cristal ; Chromium garde tous les tests.
 */
export const skipOn = (browsers: ('firefox' | 'webkit')[], reason: string) =>
  test.skip(({ browserName }) => browsers.some((browser) => browser === browserName), reason);
