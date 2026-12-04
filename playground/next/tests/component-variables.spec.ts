import { expect, test, type Page } from './fixtures';

type Property = 'backgroundColor' | 'borderTopColor' | 'borderTopLeftRadius' | 'paddingLeft';
const B: Property = 'backgroundColor';
const C: Property = 'borderTopColor';
const R: Property = 'borderTopLeftRadius';
const P: Property = 'paddingLeft';

/** Valeurs repérables posées sur le conteneur, par famille de variables. */
const families: Record<string, Record<Property, string>> = {
  field: { backgroundColor: 'rgb(1, 2, 3)', borderTopColor: 'rgb(4, 5, 6)', borderTopLeftRadius: '7px', paddingLeft: '11px' },
  button: { backgroundColor: 'rgb(10, 20, 30)', borderTopColor: 'rgb(40, 50, 60)', borderTopLeftRadius: '13px', paddingLeft: '17px' },
  card: { backgroundColor: 'rgb(21, 22, 23)', borderTopColor: 'rgb(24, 25, 26)', borderTopLeftRadius: '3px', paddingLeft: '5px' },
  dialog: { backgroundColor: 'rgb(31, 32, 33)', borderTopColor: '', borderTopLeftRadius: '9px', paddingLeft: '19px' },
  drawer: { backgroundColor: 'rgb(41, 42, 43)', borderTopColor: '', borderTopLeftRadius: '', paddingLeft: '23px' },
  popup: { backgroundColor: 'rgb(51, 52, 53)', borderTopColor: 'rgb(54, 55, 56)', borderTopLeftRadius: '1px', paddingLeft: '29px' },
  tooltip: { backgroundColor: 'rgb(61, 62, 63)', borderTopColor: '', borderTopLeftRadius: '2px', paddingLeft: '31px' },
  alert: { backgroundColor: 'rgb(71, 72, 73)', borderTopColor: 'rgb(74, 75, 76)', borderTopLeftRadius: '4px', paddingLeft: '37px' },
  badge: { backgroundColor: 'rgb(81, 82, 83)', borderTopColor: '', borderTopLeftRadius: '6px', paddingLeft: '41px' },
  table: { backgroundColor: 'rgb(91, 92, 93)', borderTopColor: 'rgb(94, 95, 96)', borderTopLeftRadius: '8px', paddingLeft: '' },
};
const css = (name: string, values: Record<Property, string>) =>
  [`--cr-${name}-background: ${values.backgroundColor}`, values.borderTopColor && `--cr-${name}-border: ${values.borderTopColor}`, values.borderTopLeftRadius && `--cr-${name}-radius: ${values.borderTopLeftRadius}`, values.paddingLeft && `--cr-${name}-padding: ${values.paddingLeft}`]
    .filter(Boolean)
    .join('; ');

/** Où chaque composant dessine sa boîte, et ce qui y est réglable (research R8, écarts de tasks.md). */
const zones: [tag: string, selector: string, family: string, properties: Property[]][] = [
  ['cr-input', 'input.control', 'field', [B, C, R, P]],
  ['cr-textarea', 'textarea.control', 'field', [B, C, R, P]],
  ['cr-select', 'button.control', 'field', [B, C, R, P]],
  ['cr-date-picker', 'input.control', 'field', [B, C, R, P]],
  ['cr-card-input', 'input.control', 'field', [B, C, R]],
  ['cr-search', '.bar', 'field', [B, C, R, P]],
  ['cr-tag-input', '.tags', 'field', [B, C, R, P]],
  ['cr-otp', '.box', 'field', [B, C, R]],
  ['cr-file-upload', '.zone', 'field', [B, C, R]],
  ['cr-button', 'button.control', 'button', [B, C, R, P]],
  ['cr-icon-button', 'button.control', 'button', [B, C, R]],
  ['cr-card', '.card', 'card', [B, C, R, P]],
  ['cr-dialog', 'dialog', 'dialog', [B, R]],
  ['cr-dialog', '.body', 'dialog', [P]],
  ['cr-drawer', 'dialog', 'drawer', [B]],
  ['cr-drawer', '.body', 'drawer', [P]],
  ['cr-menu', '.popup', 'popup', [B, C, R]],
  ['cr-popover', '.panel', 'popup', [B, C, R, P]],
  ['cr-tooltip', '.tooltip', 'tooltip', [B, R, P]],
  ['cr-alert', '.alert', 'alert', [B, C, R, P]],
  ['cr-badge', '.badge', 'badge', [B, R, P]],
  ['cr-table', ':host', 'table', [B, C, R]],
];

const styleOf = (page: Page, box: string, tag: string, selector: string) =>
  page.evaluate(
    ([box, tag, selector]) => {
      const host = document.querySelector(`[data-testid="${box}"] ${tag}`)!;
      const element = selector === ':host' ? host : host.shadowRoot!.querySelector(selector)!;
      const style = getComputedStyle(element);
      return { backgroundColor: style.backgroundColor, borderTopColor: style.borderTopColor, borderTopLeftRadius: style.borderTopLeftRadius, paddingLeft: style.paddingLeft };
    },
    [box, tag, selector] as const,
  );

test.beforeEach(async ({ page }) => {
  await page.goto('/tokens');
  await page.addStyleTag({ content: `[data-testid="tuned"] { ${Object.entries(families).map(([name, values]) => css(name, values)).join('; ')} }` });
});

for (const [tag, selector, family, properties] of zones) {
  test(`${tag} ${selector} follows the --cr-${family}-* variables set on a container, and only there`, async ({ page }) => {
    const expected = Object.fromEntries(properties.map((property) => [property, families[family][property]]));
    await expect.poll(async () => Object.fromEntries(Object.entries(await styleOf(page, 'tuned', tag, selector)).filter(([property]) => properties.includes(property as Property)))).toEqual(expected);
    const plain = await styleOf(page, 'plain', tag, selector);
    for (const property of properties) expect(plain[property], property).not.toBe(families[family][property]);
  });
}

test('a component variable wins over the global token', async ({ page }) => {
  await page.addStyleTag({ content: ':root { --cr-radius-m: 2px; } [data-testid="plain"] cr-button { --cr-button-radius: 15px; }' });
  await expect.poll(async () => (await styleOf(page, 'plain', 'cr-button', 'button.control')).borderTopLeftRadius).toBe('15px');
});

test('a variable set on the element itself still works, as before', async ({ page }) => {
  await page.addStyleTag({ content: '[data-testid="plain"] cr-button { --cr-button-background: rgb(5, 6, 7); }' });
  await expect.poll(async () => (await styleOf(page, 'plain', 'cr-button', 'button.control')).backgroundColor).toBe('rgb(5, 6, 7)');
});
