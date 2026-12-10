import { expect, test, type Page } from './fixtures';

/**
 * Tous les éléments des composants de /captures (hôtes et shadow DOM), avec une propriété calculée.
 * Un style posé par la page sur l'hôte (attribut style) n'est pas celui du composant : il est ignoré.
 */
const computed = (page: Page, property: 'borderRadius' | 'boxShadow') =>
  page.evaluate((property) => {
    const found: { where: string; value: string }[] = [];
    const walk = (root: Document | ShadowRoot, host: string) => {
      for (const element of root.querySelectorAll<HTMLElement>('*')) {
        const tag = element.localName.startsWith('cr-') ? element.localName : host;
        if (tag && !element.style[property]) {
          const where = `${tag} ${element.localName}${element.className && typeof element.className === 'string' ? `.${element.className.trim().split(/\s+/).join('.')}` : ''}`;
          found.push({ where, value: getComputedStyle(element)[property] });
        }
        if (element.shadowRoot) walk(element.shadowRoot, element.localName);
      }
    };
    walk(document, '');
    return found;
  }, property);

/** Ronds par nature (50 %), et détails de dessin de 1 à 3 px : ils ne suivent pas les tokens de rayon (data-model). */
const roundOrDetail = (value: string) => value.split(' ').every((part) => part === '50%' || /^[0-3](\.\d+)?px$/.test(part));

/** Exceptions écrites dans le composant, avec leur raison (data-model). */
const ownRadius = [
  'cr-card-input ', // dessin de la carte bancaire, en unités de conteneur
  'cr-radio-group span.dot', // point du bouton radio, rond par nature (moitié de sa taille)
];
const ownShadow = [
  'cr-theme-toggle span.thumb', // ombre de poignée, détail de dessin
  'cr-stepper div.bead', // halo de l'étape active, couleur principale
];

/** Une ombre portée : au moins une couche décalée ou floue, qui n'est pas intérieure. Un anneau (0 0 0 2px) n'en est pas une. */
const dropShadow = (value: string) =>
  value !== 'none' &&
  value.split(/,(?![^(]*\))/).some((layer) => !layer.includes('inset') && /(-?[\d.]+px) (-?[\d.]+px) ([\d.]+px)/.exec(layer)?.slice(1, 4).some((length) => length !== '0px'));

const unique = (found: { where: string; value: string }[]) => [...new Set(found.map(({ where, value }) => `${where} = ${value}`))];

const setRoot = (page: Page, css: string) => page.addStyleTag({ content: `:root, .cr-theme, :root[data-theme='dark'] { ${css} }` });

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/captures');
      if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    });

    test('radius tokens at 0 leave no rounded corner, except round shapes and drawing details', async ({ page }) => {
      await setRoot(page, '--cr-radius-s: 0px; --cr-radius-m: 0px; --cr-radius-l: 0px; --cr-radius-pill: 0px;');
      const rounded = async () =>
        // Une valeur vide : élément hors de l'arbre rendu (cr-tree-item, lu par cr-tree sans slot), donc sans coin.
        unique((await computed(page, 'borderRadius')).filter(({ where, value }) => value && !roundOrDetail(value) && !ownRadius.some((own) => where.startsWith(own))));
      await expect.poll(rounded).toEqual([]);
    });

    test('the pill radius token sets every pill shape', async ({ page }) => {
      await setRoot(page, '--cr-radius-pill: 7px;');
      const pills = async () => unique((await computed(page, 'borderRadius')).filter(({ value }) => /999px/.test(value)));
      await expect.poll(pills).toEqual([]);
    });

    test('shadow tokens set every neutral drop shadow', async ({ page }) => {
      await setRoot(page, '--cr-shadow-s: 0 0 0 1px rgb(1, 2, 3); --cr-shadow-m: 0 0 0 2px rgb(1, 2, 3); --cr-shadow-l: 0 0 0 3px rgb(1, 2, 3);');
      const left = async () =>
        unique((await computed(page, 'boxShadow')).filter(({ where, value }) => dropShadow(value) && !value.includes('rgb(1, 2, 3)') && !ownShadow.some((own) => where.startsWith(own))));
      // Certaines ombres ont une transition : on attend la fin.
      await expect.poll(left).toEqual([]);
    });
  });
}
