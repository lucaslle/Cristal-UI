import { expect, test, type Locator, type Page } from './fixtures';

const fields = ['cr-input', 'cr-textarea', 'cr-select', 'cr-search', 'cr-checkbox', 'cr-switch', 'cr-radio-group', 'cr-segmented', 'cr-slider', 'cr-rating', 'cr-quantity', 'cr-otp', 'cr-date-picker', 'cr-date-time', 'cr-file-upload', 'cr-tag-input', 'cr-card-input'];
/** Curseur, contrôle segmenté et quantité ont toujours une valeur dès le chargement : ni vides, ni invalides parce que vides. */
const alwaysValued = ['cr-slider', 'cr-segmented', 'cr-quantity'];

const field = (page: Page, tag: string) => page.getByTestId(tag);
const states = (locator: Locator) =>
  locator.evaluate((el) => ['invalid', 'user-invalid', 'required', 'disabled', 'readonly', 'empty'].filter((name) => el.matches(`:state(${name})`)));

/** Donne une valeur à chaque champ, comme la personne le ferait (ou par la propriété quand le contrôle n'a pas de saisie simple). */
const fill = async (page: Page, tag: string) => {
  const host = field(page, tag);
  const set = (name: string, value: unknown) => host.evaluate((el, [name, value]) => ((el as any)[name as string] = value), [name, value] as const);
  if (tag === 'cr-checkbox' || tag === 'cr-switch') return set('checked', true);
  if (tag === 'cr-file-upload') return host.locator('input[type="file"]').setInputFiles({ name: 'devis.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
  if (tag === 'cr-card-input') {
    // L'échéance et le cryptogramme n'apparaissent qu'une fois le numéro saisi.
    await host.getByRole('textbox').nth(0).fill('4242424242424242');
    await host.getByRole('textbox').nth(1).fill('12/30');
    return host.getByRole('textbox').nth(2).fill('123');
  }
  const values: Record<string, unknown> = { 'cr-select': 'fr', 'cr-radio-group': 'standard', 'cr-segmented': 'day', 'cr-rating': 3, 'cr-quantity': 2, 'cr-tag-input': ['bio'], 'cr-otp': '123456', 'cr-date-picker': '2026-06-15', 'cr-date-time': '2026-06-15T10:00' };
  return set(tag === 'cr-tag-input' ? 'values' : 'value', values[tag] ?? 'Lyon');
};

test.beforeEach(async ({ page }) => {
  await page.goto('/etats');
});

test('an untouched required empty field is invalid, required and empty, but not user-invalid', async ({ page }) => {
  for (const tag of fields) {
    const expected = alwaysValued.includes(tag) ? ['required'] : ['invalid', 'required', 'empty'];
    await expect.poll(() => states(field(page, tag)), tag).toEqual(expected);
  }
});

test('a refused submission adds user-invalid, and reset removes it', async ({ page }) => {
  await page.getByTestId('states-submit').click();
  for (const tag of fields.filter((tag) => !alwaysValued.includes(tag))) await expect.poll(() => states(field(page, tag)), tag).toContain('user-invalid');
  await page.getByTestId('states-reset').click();
  for (const tag of fields) await expect.poll(() => states(field(page, tag)), tag).not.toContain('user-invalid');
});

test('a text field becomes user-invalid once it was changed and left, as a native field', async ({ page }) => {
  const city = field(page, 'cr-input').getByRole('textbox');
  // Comme :user-invalid natif : une sortie sans changement (vide, puis vide) ne compte pas.
  await city.fill('L');
  await city.fill('');
  await city.blur();
  await expect.poll(() => states(field(page, 'cr-input'))).not.toContain('user-invalid');
  await city.fill('Lyon');
  await city.blur();
  await city.fill('');
  await expect.poll(() => states(field(page, 'cr-input'))).toContain('user-invalid');
});

test('a value leaves empty and invalid', async ({ page }) => {
  for (const tag of fields.filter((tag) => !alwaysValued.includes(tag))) {
    await fill(page, tag);
    await expect.poll(() => states(field(page, tag)), tag).toEqual(['required']);
  }
});

test('an error set by code makes the field invalid, and removing it brings it back', async ({ page }) => {
  for (const tag of fields) {
    const host = field(page, tag);
    await host.evaluate((el) => ((el as any).required = false));
    await host.evaluate((el) => ((el as any).error = 'Refusé par le serveur'));
    await expect.poll(() => states(host), tag).toContain('invalid');
    await host.evaluate((el) => ((el as any).error = ''));
    await expect.poll(() => states(host), tag).not.toContain('invalid');
  }
});

test('read-only and disabled fields expose their state, and read-only is never invalid', async ({ page }) => {
  await expect.poll(() => states(page.getByTestId('readonly-field'))).toEqual(['required', 'readonly', 'empty']);
  await expect.poll(() => states(page.getByTestId('disabled-field'))).toEqual(['required', 'disabled', 'empty']);
});

test('one :state(user-invalid) rule highlights every field in error after a refused submission, and none before', async ({ page }) => {
  await page.addStyleTag({ content: `${fields.join(', ')} { outline-color: rgb(0, 0, 0); } :is(${fields.join(', ')}):state(user-invalid) { outline: 3px solid rgb(200, 0, 0); }` });
  const marked = () => page.evaluate((fields) => fields.filter((tag) => getComputedStyle(document.querySelector(`[data-testid="${tag}"]`)!).outlineColor === 'rgb(200, 0, 0)'), fields);
  expect(await marked()).toEqual([]);
  await page.getByTestId('states-submit').click();
  await expect.poll(marked).toEqual(fields.filter((tag) => !alwaysValued.includes(tag)));
});
