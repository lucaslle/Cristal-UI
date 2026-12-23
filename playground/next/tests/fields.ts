import type { Page } from './fixtures';

/**
 * Les 19 champs de la démo fields-common-demo.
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
  { tag: 'cr-date-range', canBeEmpty: true, box: '.control', aligned: true },
  { tag: 'cr-time-picker', canBeEmpty: true, box: '.control', aligned: true },
  { tag: 'cr-date-time', canBeEmpty: true, box: '.control', aligned: true },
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
  'cr-date-range': async (page) => {
    const [start, end] = [field(page, 'cr-date-range').getByRole('textbox').first(), field(page, 'cr-date-range').getByRole('textbox').last()];
    await start.fill('04/05/2026');
    await end.fill('12/05/2026');
    await end.blur();
  },
  'cr-time-picker': async (page) => {
    const box = field(page, 'cr-time-picker').getByRole('combobox');
    await box.fill('14h30');
    await box.blur();
  },
  'cr-date-time': async (page) => {
    const [date, time] = [field(page, 'cr-date-time').getByRole('textbox'), field(page, 'cr-date-time').getByRole('combobox')];
    await date.fill('12/05/2026');
    await time.fill('14h30');
    await time.blur();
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

/** Pose une propriété comme le ferait la page (une valeur chargée après l'affichage), puis attend le rendu. */
export const setProp = async (page: Page, tag: FieldTag, prop: string, value: unknown, testId = 'fields-form') => {
  await page.getByTestId(testId).locator(tag).first().evaluate((el, [prop, value]) => ((el as any)[prop as string] = value), [prop, value] as const);
  await page.evaluate(() => new Promise(requestAnimationFrame));
};

/** Les données que le formulaire enverrait : { nom: valeurs } (les fichiers par leur nom). */
export const formEntries = (page: Page, testId = 'fields-form') =>
  page.getByTestId(testId).evaluate((el) => {
    const entries: Record<string, string[]> = {};
    for (const [name, value] of new FormData(el as HTMLFormElement)) (entries[name] ??= []).push(typeof value === 'string' ? value : value.name);
    return entries;
  });

/** Compte les crInput et crChange reçus par la page à partir de maintenant ; lire avec `recordedEvents`. */
export const recordEvents = (page: Page) =>
  page.evaluate(() => {
    const log: string[] = ((window as any).recorded = []);
    for (const type of ['crInput', 'crChange']) document.addEventListener(type, (event) => log.push(`${type} ${(event.target as Element).localName}`), true);
  });
export const recordedEvents = (page: Page) => page.evaluate(() => (window as any).recorded as string[]);
