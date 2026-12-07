import type { Page } from './fixtures';

/**
 * Note l'état de chaque composant Cristal au moment de son premier rendu (classe hydrated posée), avant l'affichage :
 * le rendu serveur de la page ne contient que les balises et leurs attributs, le shadow DOM vient au chargement.
 */
export const watchFirstRender = (page: Page) =>
  page.addInitScript(() => {
    const seen: Record<string, { open: boolean; width: number }> = {};
    Object.assign(window, { firstRender: seen });
    new MutationObserver((mutations) => {
      for (const { target } of mutations) {
        const element = target as HTMLElement;
        const key = element.dataset.testid ?? element.localName;
        if (element.classList.contains('hydrated') && !(key in seen)) seen[key] = { open: element.hasAttribute('open'), width: element.getBoundingClientRect().width };
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });

export const firstRender = (page: Page, testId: string) => page.evaluate((testId) => (window as unknown as { firstRender: Record<string, { open: boolean; width: number }> }).firstRender[testId], testId);
