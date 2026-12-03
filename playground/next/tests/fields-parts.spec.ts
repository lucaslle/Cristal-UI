import { expect, test } from './fixtures';
import { field, fields, setAttr, type FieldTag } from './fields';

test.beforeEach(async ({ page }) => {
  await page.goto('/champs');
});

const MARK = 'rgb(1, 2, 3)';
// La recherche et le contrôle segmenté n'ont pas de libellé visible : leur nom est porté par aria-label.
const withoutLabel: FieldTag[] = ['cr-search', 'cr-segmented'];

test('four rules on ::part(label | control | hint | error) style the matching zones of the 16 fields', async ({ page }) => {
  await page.addStyleTag({
    content: ['label', 'control', 'hint', 'error'].map((name) => `[data-testid="fields-form"] *::part(${name}) { outline: 3px solid ${MARK}; }`).join('\n'),
  });
  for (const { tag } of fields) {
    await setAttr(page, tag, 'hint', 'Aide de test');
    await setAttr(page, tag, 'error', 'Refusé par le serveur');
    const names = ['label', 'control', 'hint', 'error'].filter((name) => name !== 'label' || !withoutLabel.includes(tag));
    const styled = await field(page, tag).evaluate(
      (el, names) => Object.fromEntries(names.map((name) => [name, el.shadowRoot!.querySelector(`[part~="${name}"]`) ? getComputedStyle(el.shadowRoot!.querySelector(`[part~="${name}"]`)!).outlineColor : 'absent'])),
      names,
    );
    expect(styled, tag).toEqual(Object.fromEntries(names.map((name) => [name, MARK])));
  }
});

test('the zones specific to a field keep their name', async ({ page }) => {
  const own: [FieldTag, string][] = [
    ['cr-otp', 'box'],
    ['cr-file-upload', 'zone'],
    ['cr-rating', 'star'],
    ['cr-segmented', 'segment'],
    ['cr-switch', 'track'],
    ['cr-quantity', 'button'],
    ['cr-tag-input', 'tag'],
  ];
  for (const [tag, name] of own) {
    if (tag === 'cr-tag-input') {
      const box = field(page, tag).getByRole('textbox');
      await box.fill('urgent');
      await box.press('Enter');
    }
    await expect.poll(() => field(page, tag).evaluate((el, name) => !!el.shadowRoot!.querySelector(`[part~="${name}"]`), name), `${tag} ${name}`).toBe(true);
  }
});
