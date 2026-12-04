import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';

type Density = 'compact' | 'normal' | 'comfortable';
const choose = (page: Page, density: Density) => page.getByTestId(`density-${density}`).click();

/**
 * WCAG 2.5.8 : chaque cible fait au moins 24 × 24 px, ou un disque de 24 px centré sur elle ne touche aucune autre cible.
 * Les cibles sont cherchées dans l'écran, shadow DOM compris ; un élément masqué (taille nulle ou d'un pixel) n'en est pas une.
 */
const smallTargets = (page: Page) =>
  page.evaluate(() => {
    const targets: { name: string; rect: DOMRect }[] = [];
    const selector = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"]), [role="option"], [role="button"]';
    const walk = (root: Element | ShadowRoot, host: string) => {
      for (const element of root.querySelectorAll('*')) {
        const tag = element.localName.startsWith('cr-') ? element.localName : host;
        if (element.matches(selector)) {
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          if (rect.width > 1 && rect.height > 1 && style.visibility !== 'hidden' && style.opacity !== '0') targets.push({ name: `${tag} ${element.localName}${element.getAttribute('part') ? `[${element.getAttribute('part')}]` : ''} "${(element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 20)}"`, rect });
        }
        if (element.shadowRoot) walk(element.shadowRoot, element.localName);
      }
    };
    walk(document.querySelector('[data-testid="screen"]')!, '');
    const near = (a: DOMRect, b: DOMRect) => {
      const cx = a.x + a.width / 2;
      const cy = a.y + a.height / 2;
      const dx = Math.max(b.x - cx, 0, cx - (b.x + b.width));
      const dy = Math.max(b.y - cy, 0, cy - (b.y + b.height));
      return Math.hypot(dx, dy) < 12;
    };
    return targets
      .filter(({ rect }) => rect.width < 24 || rect.height < 24)
      .filter(({ rect }) => targets.some((other) => other.rect !== rect && !(other.rect.x === rect.x && other.rect.y === rect.y) && near(rect, other.rect)))
      .map(({ name, rect }) => `${name} ${Math.round(rect.width)}×${Math.round(rect.height)}`);
  });

/** Le contour de focus tient-il dans tous les ancêtres qui rognent (overflow autre que visible) ? */
const outlineClipped = (page: Page, testId: string, selector: string) =>
  page.evaluate(
    ([testId, selector]) => {
      const element = document.querySelector(`[data-testid="${testId}"]`)!.shadowRoot!.querySelector<HTMLElement>(selector)!;
      element.focus();
      const style = getComputedStyle(element);
      if (style.outlineStyle === 'none') return 'pas de contour de focus';
      const grow = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
      const rect = element.getBoundingClientRect();
      const box = { left: rect.left - grow, top: rect.top - grow, right: rect.right + grow, bottom: rect.bottom + grow };
      let node: Node | null = element.parentNode;
      while (node) {
        if (node instanceof Element && getComputedStyle(node).overflow !== 'visible') {
          const clip = node.getBoundingClientRect();
          if (box.left < clip.left - 0.5 || box.top < clip.top - 0.5 || box.right > clip.right + 0.5 || box.bottom > clip.bottom + 0.5) return node.localName;
        }
        node = node instanceof ShadowRoot ? node.host : node.parentNode;
      }
      return '';
    },
    [testId, selector] as const,
  );

test.beforeEach(async ({ page }) => {
  await page.goto('/densite');
});

test('in compact, every target is at least 24 × 24 px or spaced enough', async ({ page }) => {
  await choose(page, 'compact');
  await expect.poll(() => smallTargets(page)).toEqual([]);
});

for (const density of ['compact', 'normal', 'comfortable'] as Density[]) {
  test(`the focus outline is never cut, ${density}`, async ({ page }) => {
    await choose(page, density);
    // Une touche met la page en navigation au clavier : le focus donné ensuite par le code est visible, comme au clavier.
    await page.keyboard.press('Shift');
    // La recherche dessine son focus par une ombre sur sa boîte (focus-within), dans ses propres limites : elle n'est pas mesurée ici.
    for (const [testId, selector] of [
      ['status', '[part~="control"]'],
      ['filter', 'button.control'],
      ['table', 'th[part~="header"]'],
    ]) {
      expect(await outlineClipped(page, testId, selector), `${testId} ${selector}`).toBe('');
    }
  });

  for (const theme of ['light', 'dark']) {
    test(`no axe violation, ${density}, ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
      await choose(page, density);
      const results = await new AxeBuilder({ page }).include('[data-testid="screen"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
}
