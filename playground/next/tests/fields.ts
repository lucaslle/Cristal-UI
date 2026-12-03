import type { Page } from './fixtures';

/** Les 16 champs de la démo fields-common-demo. `canBeEmpty` : le champ peut n'avoir aucune valeur (un curseur, un contrôle segmenté ou une quantité en ont toujours une). */
export const fields = [
  { tag: 'cr-input', canBeEmpty: true },
  { tag: 'cr-textarea', canBeEmpty: true },
  { tag: 'cr-select', canBeEmpty: true },
  { tag: 'cr-checkbox', canBeEmpty: true },
  { tag: 'cr-switch', canBeEmpty: true },
  { tag: 'cr-radio-group', canBeEmpty: true },
  { tag: 'cr-slider', canBeEmpty: false },
  { tag: 'cr-rating', canBeEmpty: true },
  { tag: 'cr-quantity', canBeEmpty: false },
  { tag: 'cr-otp', canBeEmpty: true },
  { tag: 'cr-date-picker', canBeEmpty: true },
  { tag: 'cr-file-upload', canBeEmpty: true },
  { tag: 'cr-tag-input', canBeEmpty: true },
  { tag: 'cr-card-input', canBeEmpty: true },
  { tag: 'cr-search', canBeEmpty: true },
  { tag: 'cr-segmented', canBeEmpty: false },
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
