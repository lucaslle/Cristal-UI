import { expect, test, type Page } from './fixtures';
import { a11yState, field, fields, form, formEntries, setProp } from './fields';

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
    expect((await formEntries(page))['f-search']).toEqual(['']);
  });

  test('a reset goes back to the value set by the page', async ({ page }) => {
    await setProp(page, 'cr-search', 'value', 'sacs');
    await box(page).fill('chaussures');
    await reset(page);
    await expect(box(page)).toHaveValue('sacs');
    expect((await formEntries(page))['f-search']).toEqual(['sacs']);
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
    expect((await formEntries(page))['f-search']).toBeUndefined();
    await page.evaluate(() => ((document.getElementById('group') as HTMLFieldSetElement).disabled = false));
    await expect(box(page)).toBeEnabled();
    expect((await formEntries(page))['f-search']).toEqual(['lampe']);
  });
});

test('a disabled field group disables the 16 fields, and enables them again', async ({ page }) => {
  await form(page).evaluate((el) => {
    const group = document.createElement('fieldset');
    group.id = 'group';
    group.append(...el.querySelectorAll('cr-input, cr-textarea, cr-select, cr-checkbox, cr-switch, cr-radio-group, cr-slider, cr-rating, cr-quantity, cr-otp, cr-date-picker, cr-file-upload, cr-tag-input, cr-card-input, cr-search, cr-segmented'));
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
