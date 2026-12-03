import { expect, test, type Page } from './fixtures';
import { field, fields, form, formValid, interactions, setAttr, type FieldTag } from './fields';

test.beforeEach(async ({ page }) => {
  await page.goto('/champs');
});

// cr-rating garde son mode lecture seule d'avant : une image nommée par la note (« Note : 4 sur 5 »), sans arrêt de tabulation (FR-002).
const imageWhenReadonly: FieldTag[] = ['cr-rating'];
// Un bouton de choix de fichier n'a aucun moyen ARIA d'annoncer la lecture seule : la zone inactive et l'absence de bouton suffisent.
const notAnnounced: FieldTag[] = ['cr-rating', 'cr-file-upload'];

/** Valeur posée avant le test, pour vérifier qu'elle part avec le formulaire et qu'elle ne change pas. */
const prefill: Partial<Record<FieldTag, [string, unknown]>> = {
  'cr-input': ['value', 'Ada'],
  'cr-textarea': ['value', 'Note'],
  'cr-select': ['value', 'fr'],
  'cr-checkbox': ['checked', true],
  'cr-switch': ['checked', true],
  'cr-radio-group': ['value', 'standard'],
  'cr-rating': ['value', 4],
  'cr-otp': ['value', '1234'],
  'cr-date-picker': ['value', '2026-05-12'],
  'cr-tag-input': ['values', ['urgent']],
  'cr-search': ['value', 'lampe'],
};

const snapshot = (page: Page, tag: FieldTag) =>
  field(page, tag).evaluate((el) => {
    const host = el as unknown as Record<string, unknown>;
    return JSON.stringify([host.value, host.checked, host.values]);
  });

const sent = (page: Page, name: string) => form(page).evaluate((el, name) => new FormData(el as HTMLFormElement).getAll(name).length > 0, name);

for (const { tag } of fields) {
  test(`${tag}: read-only keeps the value, stays reachable and is submitted`, async ({ page }) => {
    const [property, value] = prefill[tag] ?? [];
    if (property) await field(page, tag).evaluate((el, [property, value]) => ((el as unknown as Record<string, unknown>)[property as string] = value), [property, value]);
    await setAttr(page, tag, 'readonly', '');
    const before = await snapshot(page, tag);

    if (!imageWhenReadonly.includes(tag)) {
      await field(page, tag).focus();
      expect(await field(page, tag).evaluate((el) => !!el.shadowRoot!.activeElement), 'focusable').toBe(true);
    }
    if (!notAnnounced.includes(tag)) {
      expect(await field(page, tag).evaluate((el) => !!el.shadowRoot!.querySelector('[readonly], [aria-readonly="true"]')), 'announced').toBe(true);
    }

    await field(page, tag).evaluate((el) => {
      (window as any).events = 0;
      for (const type of ['crInput', 'crChange']) el.addEventListener(type, () => (window as any).events++);
    });
    page.setDefaultTimeout(1500);
    await interactions[tag](page).catch(() => undefined);
    page.setDefaultTimeout(30000);
    expect(await page.evaluate(() => (window as any).events), 'events').toBe(0);
    expect(await snapshot(page, tag), 'value').toBe(before);

    const name = await field(page, tag).getAttribute('name');
    if (property || ['cr-slider', 'cr-quantity', 'cr-segmented'].includes(tag)) expect(await sent(page, name!), 'submitted').toBe(true);
  });
}

test('read-only and required on an empty field do not block the submit', async ({ page }) => {
  for (const { tag } of fields) {
    await setAttr(page, tag, 'required', '');
    await setAttr(page, tag, 'readonly', '');
  }
  expect(await formValid(page)).toBe(true);
});

test('disabled wins over read-only: no focus and no value sent', async ({ page }) => {
  await field(page, 'cr-input').evaluate((el) => ((el as unknown as { value: string }).value = 'Ada'));
  await setAttr(page, 'cr-input', 'readonly', '');
  await setAttr(page, 'cr-input', 'disabled', '');
  await field(page, 'cr-input').focus();
  expect(await field(page, 'cr-input').evaluate((el) => el.shadowRoot!.activeElement)).toBeNull();
  expect(await sent(page, 'f-input')).toBe(false);
});
