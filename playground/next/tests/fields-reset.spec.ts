import { expect, test, type Page } from './fixtures';
import { a11yState, field, fields, form, formEntries, interactions, recordEvents, recordedEvents, setProp, type FieldTag } from './fields';

test.beforeEach(async ({ page }) => {
  await page.goto('/champs');
});

const reset = (page: Page) => form(page).evaluate((el) => (el as HTMLFormElement).reset());

test.describe('cr-search', () => {
  const box = (page: Page) => field(page, 'cr-search').getByRole('searchbox');

  test('a reset empties the search and shows the placeholder again', async ({ page }) => {
    await setProp(page, 'cr-search', 'placeholder', 'Rechercher');
    await box(page).fill('chaussures');
    await reset(page);
    await expect(box(page)).toHaveValue('');
    await expect(box(page)).toHaveAttribute('placeholder', 'Rechercher');
    await expect.poll(async () => (await formEntries(page))['f-search']).toEqual(['']);
  });

  test('a reset goes back to the value set by the page', async ({ page }) => {
    await setProp(page, 'cr-search', 'value', 'sacs');
    await box(page).fill('chaussures');
    await reset(page);
    await expect(box(page)).toHaveValue('sacs');
    await expect.poll(async () => (await formEntries(page))['f-search']).toEqual(['sacs']);
  });

  test('a reset hides the "required" error until the next submit', async ({ page }) => {
    await setProp(page, 'cr-search', 'required', true);
    await form(page).evaluate((el) => (el as HTMLFormElement).requestSubmit());
    const error = async () => (await a11yState(page, 'cr-search')).error;
    await expect.poll(error).not.toBe('');
    await reset(page);
    await expect.poll(error).toBe('');
  });

  test('a disabled field group disables the search', async ({ page }) => {
    await box(page).fill('lampe');
    await form(page).evaluate((el) => {
      const search = el.querySelector('cr-search')!;
      const group = document.createElement('fieldset');
      group.id = 'group';
      search.before(group);
      group.append(search);
    });
    await expect(field(page, 'cr-search')).toHaveCount(1);
    await page.evaluate(() => ((document.getElementById('group') as HTMLFieldSetElement).disabled = true));
    await expect(box(page)).toBeDisabled();
    await expect.poll(async () => (await formEntries(page))['f-search']).toBeUndefined();
    await page.evaluate(() => ((document.getElementById('group') as HTMLFieldSetElement).disabled = false));
    await expect(box(page)).toBeEnabled();
    await expect.poll(async () => (await formEntries(page))['f-search']).toEqual(['lampe']);
  });
});

test('a disabled field group disables the 19 fields, and enables them again', async ({ page }) => {
  await form(page).evaluate((el) => {
    const group = document.createElement('fieldset');
    group.id = 'group';
    group.append(...el.querySelectorAll('cr-input, cr-textarea, cr-select, cr-checkbox, cr-switch, cr-radio-group, cr-slider, cr-rating, cr-quantity, cr-otp, cr-date-picker, cr-date-range, cr-time-picker, cr-date-time, cr-file-upload, cr-tag-input, cr-card-input, cr-search, cr-segmented'));
    el.prepend(group);
  });
  const disabledInside = () =>
    page.evaluate((tags) => tags.map((tag) => !!document.querySelector(tag)!.shadowRoot!.querySelector('input:disabled, textarea:disabled, button:disabled')), fields.map((f) => f.tag));
  const toggle = (disabled: boolean) => page.evaluate((disabled) => ((document.getElementById('group') as HTMLFieldSetElement).disabled = disabled), disabled);
  await toggle(true);
  await expect.poll(disabledInside).toEqual(fields.map(() => true));
  await toggle(false);
  await expect.poll(disabledInside).toEqual(fields.map(() => false));
});

/** Valeur posée par la page après l'affichage ; la carte et les fichiers n'ont pas de valeur de départ. */
const pageValues: Partial<Record<FieldTag, [string, unknown]>> = {
  'cr-input': ['value', 'Grace Hopper'],
  'cr-textarea': ['value', 'Appeler avant'],
  'cr-select': ['value', 'fr'],
  'cr-checkbox': ['checked', true],
  'cr-switch': ['checked', true],
  'cr-radio-group': ['value', 'standard'],
  'cr-slider': ['value', 30],
  'cr-rating': ['value', 2],
  'cr-quantity': ['value', 4],
  'cr-otp': ['value', '5678'],
  'cr-date-picker': ['value', '2026-01-15'],
  'cr-date-range': ['start', '2026-01-15'],
  'cr-time-picker': ['value', '10:30'],
  'cr-date-time': ['value', '2026-01-15T10:30'],
  'cr-tag-input': ['values', ['client']],
  'cr-search': ['value', 'sacs'],
  'cr-segmented': ['value', 'csv'],
};
/** Modifications qui changent forcément la valeur posée par la page. */
const changes: Partial<Record<FieldTag, (page: Page) => Promise<unknown>>> = {
  // Effacer le dernier chiffre : fill sélectionne tout puis tape, mais le champ ramène le curseur au bout à chaque sélection, d'où une saisie ajoutée puis tronquée selon l'ordre d'arrivée.
  'cr-otp': async (page) => {
    const box = field(page, 'cr-otp').getByRole('textbox');
    await box.press('End');
    await box.press('Backspace');
  },
  'cr-segmented': (page) => field(page, 'cr-segmented').getByRole('radio', { name: 'PDF' }).click(),
};
const nameOf = (page: Page, tag: FieldTag) => field(page, tag).evaluate((el) => el.getAttribute('name')!);
const entriesOf = async (page: Page, name: string) => Object.entries(await formEntries(page)).filter(([key]) => key.startsWith(name));
const nextFrame = (page: Page) => page.evaluate(() => new Promise(requestAnimationFrame));

for (const { tag } of fields) {
  test(`${tag}: a reset goes back to the last value set by the page, without error nor event`, async ({ page }) => {
    const set = pageValues[tag];
    if (set) await setProp(page, tag, set[0], set[1]);
    const name = await nameOf(page, tag);
    const expected = await entriesOf(page, name);
    await (changes[tag] ?? interactions[tag])(page);
    // Une personne ne réinitialise pas dans la même image que sa saisie : on laisse le champ se rendre.
    await nextFrame(page);
    // La valeur du formulaire suit le rendu du champ : on l'attend, comme après le reset.
    await expect.poll(() => entriesOf(page, name)).not.toEqual(expected);
    await recordEvents(page);
    await reset(page);
    await expect.poll(() => entriesOf(page, name)).toEqual(expected);
    expect((await a11yState(page, tag)).error).toBe('');
    expect(await recordedEvents(page)).toEqual([]);
  });

  test(`${tag}: a reset keeps an error set by the code`, async ({ page }) => {
    await setProp(page, tag, 'error', 'Refusé par le serveur');
    await reset(page);
    await nextFrame(page);
    expect((await a11yState(page, tag)).error).toBe('Refusé par le serveur');
  });
}

test('cr-input: a reset removes the "filled for you" hint', async ({ page }) => {
  await setProp(page, 'cr-input', 'completions', ['Ada Lovelace']);
  const box = field(page, 'cr-input').getByRole('textbox');
  await box.fill('Ad');
  await box.press('ArrowRight');
  const hint = field(page, 'cr-input').locator('.filled-hint');
  await expect(hint).toHaveCount(1);
  await reset(page);
  await expect(hint).toHaveCount(0);
});

test('cr-tag-input: a reset empties the text typed but not added', async ({ page }) => {
  const box = field(page, 'cr-tag-input').getByRole('textbox');
  await box.fill('brouillon');
  await reset(page);
  await expect(box).toHaveValue('');
});
