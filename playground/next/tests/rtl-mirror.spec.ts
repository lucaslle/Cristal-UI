import { expect, test, type Page } from './fixtures';
import { open } from './visual/capture';

/**
 * Spec 010, SC-001 : chaque cadre de /captures?dir=rtl est le miroir géométrique de /captures.
 * Les boîtes d'éléments se comparent ; le texte, lui, n'est pas un élément et ne compte pas.
 * On mesure ces éléments, mais pas ce qu'ils contiennent : leur intérieur garde son sens (data-model.md, exceptions).
 * Les éléments en ligne (display: inline) ne sont pas mesurés : le texte qui les porte les place, et une phrase
 * en français garde son ordre de gauche à droite dans une page de droite à gauche (cas limite de la spec).
 */
const KEEP_INSIDE = [
  'svg', // dessin d'une icône : seule sa boîte se met en miroir ; les icônes directionnelles sont vérifiées à part
  'cr-chart', // l'axe du temps reste de gauche à droite
  'cr-sparkline',
  'cr-number', // un nombre avec son signe et son unité, toujours de gauche à droite
  '.combo', // une combinaison de touches de cr-kbd (Ctrl + K), de gauche à droite
  '[part="value"]', // montant de cr-stat (48 230 €) et pourcentage de cr-progress, de gauche à droite
  '.otp', // cases du code à usage unique, remplies de gauche à droite
  'pre', // bloc de code, lu de gauche à droite
];

type Box = [x: number, y: number, w: number, h: number];
type Frames = Record<string, { width: number; boxes: Record<string, Box> }>;

const measure = async (page: Page, dir: 'ltr' | 'rtl'): Promise<Frames> => {
  await open(page, 'light', dir);
  // Les entrées et transitions lancées au chargement se terminent avant la mesure.
  await page.waitForTimeout(1500);
  return page.evaluate((keepInside) => {
    // document.getAnimations() ne voit pas les racines fantômes : on les interroge une à une.
    const all = (root: Document | ShadowRoot): Animation[] => [
      ...root.getAnimations(),
      ...[...root.querySelectorAll('*')].flatMap((el) => (el.shadowRoot ? all(el.shadowRoot) : [])),
    ];
    // Animations figées au même point dans les deux sens : finies à leur fin, infinies à leur début.
    for (const animation of all(document)) {
      if (animation.effect?.getComputedTiming().iterations === Infinity) {
        animation.pause();
        animation.currentTime = 0;
      } else animation.finish();
    }
    const out: Frames = {};
    for (const frame of document.querySelectorAll<HTMLElement>('[data-capture]')) {
      const origin = frame.getBoundingClientRect();
      const boxes: Record<string, Box> = {};
      const walk = (root: Element | ShadowRoot, path: string) => {
        Array.from(root.children).forEach((el, index) => {
          const key = `${path}/${el.localName}${index}`;
          const style = getComputedStyle(el);
          if (style.display === 'inline') return;
          const rect = el.getBoundingClientRect();
          if (rect.width && rect.height && style.visibility !== 'hidden') boxes[key] = [rect.left - origin.left, rect.top - origin.top, rect.width, rect.height];
          if (keepInside.some((selector) => el.matches(selector))) return;
          if (el.shadowRoot) walk(el.shadowRoot, `${key}#`);
          walk(el, key);
        });
      };
      walk(frame, '');
      out[frame.dataset.capture!] = { width: origin.width, boxes };
    }
    return out;
  }, KEEP_INSIDE);
};

const near = (a: number, b: number) => Math.abs(a - b) <= 1;

test('every capture frame is the mirror of itself right to left', async ({ page }) => {
  test.setTimeout(120_000);
  const ltr = await measure(page, 'ltr');
  const rtl = await measure(page, 'rtl');
  expect(Object.keys(rtl)).toEqual(Object.keys(ltr));
  for (const [name, { width, boxes }] of Object.entries(ltr)) {
    const wrong = Object.entries(boxes).flatMap(([key, [x, y, w, h]]) => {
      const mirrored = rtl[name].boxes[key];
      if (!mirrored) return [`${key} : absent en droite à gauche`];
      const [x2, y2, w2, h2] = mirrored;
      const expected = width - x - w;
      return near(x2, expected) && near(y2, y) && near(w2, w) && near(h2, h) ? [] : [`${key} : x ${x2.toFixed(1)} au lieu de ${expected.toFixed(1)}, y ${y2.toFixed(1)}/${y.toFixed(1)}, ${w2.toFixed(1)}×${h2.toFixed(1)} au lieu de ${w.toFixed(1)}×${h.toFixed(1)}`];
    });
    expect.soft(wrong.slice(0, 6), `${name} (${wrong.length} écart(s))`).toEqual([]);
  }
});
