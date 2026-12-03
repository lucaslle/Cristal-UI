import type { Page } from './fixtures';

/**
 * Les 16 champs de la démo fields-common-demo.
 * - `canBeEmpty` : le champ peut n'avoir aucune valeur (un curseur, un contrôle segmenté ou une quantité en ont toujours une).
 * - `box` : l'élément dont la taille suit `size`, dans le shadow DOM.
 * - `aligned` : à taille égale, la hauteur de `box` est celle d'un bouton ; sinon elle grandit seulement avec la taille.
 */
export const fields = [
  { tag: 'cr-input', canBeEmpty: true, box: '.control', aligned: true },
  { tag: 'cr-textarea', canBeEmpty: true, box: '.control', aligned: false },
  { tag: 'cr-select', canBeEmpty: true, box: '.control', aligned: true },
  { tag: 'cr-checkbox', canBeEmpty: true, box: '.box', aligned: false },
  { tag: 'cr-switch', canBeEmpty: true, box: '.track', aligned: false },
  { tag: 'cr-radio-group', canBeEmpty: true, box: '.circle', aligned: false },
  { tag: 'cr-slider', canBeEmpty: false, box: '.input', aligned: false },
  { tag: 'cr-rating', canBeEmpty: true, box: '.star', aligned: false },
  { tag: 'cr-quantity', canBeEmpty: false, box: '[part~="control"]', aligned: true },
  { tag: 'cr-otp', canBeEmpty: true, box: '.box', aligned: false },
  { tag: 'cr-date-picker', canBeEmpty: true, box: '.control', aligned: true },
  { tag: 'cr-file-upload', canBeEmpty: true, box: '.zone', aligned: false },
  { tag: 'cr-tag-input', canBeEmpty: true, box: '.tags', aligned: true },
  { tag: 'cr-card-input', canBeEmpty: true, box: '.control', aligned: true },
  { tag: 'cr-search', canBeEmpty: true, box: '.bar', aligned: true },
  { tag: 'cr-segmented', canBeEmpty: false, box: '.segment', aligned: false },
] as const;

export type FieldTag = (typeof fields)[number]['tag'];

export const form = (page: Page) => page.getByTestId('fields-form');
export const field = (page: Page, tag: FieldTag) => form(page).locator(tag);

/** Pose (ou retire, avec null) un attribut sur un champ, puis attend son rendu. */
export const setAttr = async (page: Page, tag: FieldTag, name: string, value: string | null) => {
  await field(page, tag).evaluate(
    (el, [name, value]) => (value === null ? el.removeAttribute(name!) : el.setAttribute(name!, value)),
    [name, value],
  );
  await page.evaluate(() => new Promise(requestAnimationFrame));
};

/** Ce que le champ expose aux technologies d'assistance : textes reliés par aria-describedby, aria-invalid, aria-required, marque obligatoire. */
export const a11yState = (page: Page, tag: FieldTag) =>
  field(page, tag).evaluate((el) => {
    const root = el.shadowRoot!;
    const described = [...root.querySelectorAll('[aria-describedby]')];
    const ids = described.flatMap((node) => node.getAttribute('aria-describedby')!.split(/\s+/));
    return {
      describedBy: ids.map((id) => root.getElementById(id)?.textContent?.trim() ?? '').join(' | '),
      invalid: !!root.querySelector('[aria-invalid="true"]'),
      requiredAnnounced: !!root.querySelector('[required], [aria-required="true"]'),
      requiredMark: !!root.querySelector('.required'),
      error: root.querySelector('[part~="error"]')?.textContent?.trim() ?? '',
    };
  });

export const formValid = (page: Page) => form(page).evaluate((el) => (el as HTMLFormElement).checkValidity());

/** Largeur et hauteur arrondies de l'élément `selector` du shadow DOM d'un champ. */
export const boxSize = (page: Page, tag: FieldTag, selector: string) =>
  field(page, tag).evaluate((el, selector) => {
    const box = el.shadowRoot!.querySelector(selector)!.getBoundingClientRect();
    return [Math.round(box.width), Math.round(box.height)];
  }, selector);

/** Une modification faite par la personne, au clavier ou à la souris, puis validée. */
export const interactions: Record<FieldTag, (page: Page) => Promise<void>> = {
  'cr-input': async (page) => {
    const box = field(page, 'cr-input').getByRole('textbox');
    await box.fill('Ada Lovelace');
    await box.blur();
  },
  'cr-textarea': async (page) => {
    const box = field(page, 'cr-textarea').getByRole('textbox');
    await box.fill('Livrer le matin');
    await box.blur();
  },
  'cr-select': async (page) => {
    await field(page, 'cr-select').getByRole('combobox').click();
    await field(page, 'cr-select').getByRole('option', { name: 'Belgique' }).click();
  },
  'cr-checkbox': (page) => field(page, 'cr-checkbox').getByRole('checkbox').click(),
  'cr-switch': (page) => field(page, 'cr-switch').getByRole('switch').click(),
  'cr-radio-group': (page) => field(page, 'cr-radio-group').getByRole('radio', { name: 'Express' }).click(),
  'cr-slider': (page) => field(page, 'cr-slider').getByRole('slider').press('ArrowRight'),
  'cr-rating': (page) => field(page, 'cr-rating').getByRole('radio').nth(2).click(),
  'cr-quantity': (page) => field(page, 'cr-quantity').getByRole('spinbutton').press('ArrowUp'),
  'cr-otp': (page) => field(page, 'cr-otp').getByRole('textbox').pressSequentially('1234'),
  'cr-date-picker': async (page) => {
    const box = field(page, 'cr-date-picker').getByRole('textbox');
    await box.fill('12/05/2026');
    await box.blur();
  },
  'cr-file-upload': (page) => field(page, 'cr-file-upload').locator('input[type="file"]').setInputFiles({ name: 'devis.txt', mimeType: 'text/plain', buffer: Buffer.from('devis') }),
  'cr-tag-input': async (page) => {
    const box = field(page, 'cr-tag-input').getByRole('textbox');
    await box.fill('urgent');
    await box.press('Enter');
  },
  'cr-card-input': async (page) => {
    const box = field(page, 'cr-card-input').getByRole('textbox').first();
    await box.fill('4242 4242 4242 4242');
    await box.blur();
  },
  'cr-search': async (page) => {
    const box = field(page, 'cr-search').getByRole('searchbox');
    await box.fill('lampe');
    await box.blur();
  },
  'cr-segmented': (page) => field(page, 'cr-segmented').getByRole('radio', { name: 'CSV' }).click(),
};
