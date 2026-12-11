import { expect, test, type Page } from './fixtures';

/**
 * Spec 010, FR-004 : un mouvement horizontal part du côté miroir en droite à gauche.
 * L'animation nommée est attrapée dès son départ (à chaque image), figée à son début puis à sa fin :
 * on compare le décalage horizontal de départ de sa cible, gauche à droite puis droite à gauche.
 */
const startShift = async (page: Page, dir: 'ltr' | 'rtl', url: string, name: string, act: (page: Page) => Promise<void>) => {
  await page.goto(url);
  await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
  // Les transitions lancées par le changement de sens se terminent avant l'action mesurée.
  await page.waitForTimeout(1000);
  const found = page.waitForFunction(
    (name) => {
      // document.getAnimations() ne voit pas les racines fantômes : on les interroge une à une.
      const all = (root: Document | ShadowRoot): Animation[] => [
        ...root.getAnimations(),
        ...[...root.querySelectorAll('*')].flatMap((el) => (el.shadowRoot ? all(el.shadowRoot) : [])),
      ];
      const animation = all(document).find((a) => ((a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty) === name);
      if (!animation) return undefined;
      animation.pause();
      const target = (animation.effect as KeyframeEffect).target as Element;
      const end = Number(animation.effect!.getComputedTiming().endTime);
      animation.currentTime = 0;
      const from = target.getBoundingClientRect();
      animation.currentTime = end - 1;
      const to = target.getBoundingClientRect();
      return from.left + from.width / 2 - (to.left + to.width / 2);
    },
    name,
    { polling: 'raf' },
  );
  await act(page);
  return (await (await found).jsonValue()) as number;
};

const cases: [what: string, url: string, name: string, act: (page: Page) => Promise<void>][] = [
  ['the next tab panel', '/', 'cr-segmented-in', (page) => page.getByTestId('tabs').getByRole('tab', { name: 'Avis' }).click()],
  [
    'the next month',
    '/',
    'cr-date-slide',
    async (page) => {
      await page.locator('cr-date-picker[name="delivery"]').getByRole('button', { name: /date/ }).click();
      await page.getByRole('dialog', { name: 'Choisir une date' }).getByRole('button', { name: 'Mois suivant' }).click();
    },
  ],
  ['a notification', '/notifications', 'cr-alert-slide', (page) => page.getByTestId('toast-success').click()],
  ['the drawer', '/etats', 'translate', (page) => page.getByTestId('open-drawer').click()],
];

for (const [what, url, name, act] of cases) {
  test(`${what} moves in from the mirrored side right to left`, async ({ page }) => {
    const ltr = await startShift(page, 'ltr', url, name, act);
    const rtl = await startShift(page, 'rtl', url, name, act);
    expect(Math.abs(ltr)).toBeGreaterThan(4);
    expect(Math.sign(rtl)).toBe(-Math.sign(ltr));
    expect(Math.abs(Math.abs(rtl) - Math.abs(ltr))).toBeLessThan(3);
  });
}
