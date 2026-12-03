import { expect, test, type Page } from './fixtures';
import { field, type FieldTag } from './fields';

test.beforeEach(async ({ page }) => {
  await page.goto('/champs');
});

/** Champs qui acceptent start et end, et la boîte bordée dans laquelle le contenu doit rester. */
const withSlots: [FieldTag, string][] = [
  ['cr-input', '.control'],
  ['cr-textarea', '.control'],
  ['cr-select', '.control'],
  ['cr-date-picker', '.control'],
  ['cr-search', '.bar'],
];

const addSlots = (page: Page, tag: FieldTag) =>
  field(page, tag).evaluate((el) => {
    const start = Object.assign(document.createElement('span'), { slot: 'start', textContent: '€' });
    start.setAttribute('aria-hidden', 'true');
    const end = Object.assign(document.createElement('button'), { slot: 'end', type: 'button', textContent: 'Afficher' });
    el.append(start, end);
  });

/** Rectangles du contenu start et end, de la boîte bordée, et de la zone où s'écrit la valeur (sans marges intérieures). */
const geometry = (page: Page, tag: FieldTag, box: string) =>
  field(page, tag).evaluate(async (el, box) => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const rect = (node: Element) => node.getBoundingClientRect().toJSON() as DOMRect;
    const border = el.shadowRoot!.querySelector(box)!;
    const control = el.shadowRoot!.querySelector('input, textarea, .trigger .value') as HTMLElement;
    const style = getComputedStyle(control.closest('.control') ?? control);
    const outer = rect(control.closest('.control') ?? control);
    return {
      start: rect(el.querySelector('[slot="start"]')!),
      end: rect(el.querySelector('[slot="end"]')!),
      border: rect(border),
      text: { left: outer.left + parseFloat(style.paddingLeft), right: outer.right - parseFloat(style.paddingRight) },
    };
  }, box);

for (const [tag, box] of withSlots) {
  test(`${tag}: start and end sit inside the border, and the value never runs under them`, async ({ page }) => {
    await addSlots(page, tag);
    const { start, end, border, text } = await geometry(page, tag, box);
    for (const item of [start, end]) {
      expect(item.left).toBeGreaterThanOrEqual(border.left);
      expect(item.right).toBeLessThanOrEqual(border.right);
      expect(item.top).toBeGreaterThanOrEqual(border.top);
      expect(item.bottom).toBeLessThanOrEqual(border.bottom);
    }
    expect(text.left).toBeGreaterThanOrEqual(start.right);
    expect(text.right).toBeLessThanOrEqual(end.left);
  });

  test(`${tag}: decorative content is not announced, and a button in end is reachable with Tab`, async ({ page }) => {
    await addSlots(page, tag);
    const name = await field(page, tag).evaluate((el) => (el as unknown as { label: string }).label);
    const focusable = field(page, tag).locator('input, textarea, [role="combobox"]').first();
    await expect(focusable).toHaveAccessibleName(name!);
    await focusable.focus();
    await page.keyboard.press('Tab');
    await expect(field(page, tag).getByRole('button', { name: 'Afficher' })).toBeFocused();
  });
}
