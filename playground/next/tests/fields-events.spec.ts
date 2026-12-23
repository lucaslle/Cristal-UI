import { expect, test, type Page } from './fixtures';
import { field, fields, interactions, type FieldTag } from './fields';

test.beforeEach(async ({ page }) => {
  await page.goto('/champs');
});

/** Type attendu du detail, d'après le contrat (contracts/field-api.md). */
const detailKind: Partial<Record<FieldTag, string>> = {
  'cr-checkbox': 'boolean',
  'cr-switch': 'boolean',
  'cr-slider': 'number',
  'cr-rating': 'number',
  'cr-quantity': 'number',
  'cr-file-upload': 'array',
  'cr-tag-input': 'array',
  'cr-card-input': 'object',
  'cr-date-range': 'object',
};

const listen = (page: Page, tag: FieldTag) =>
  field(page, tag).evaluate((el) => {
    const log: { type: string; kind: string }[] = ((window as any).events = []);
    const kind = (detail: unknown) => (Array.isArray(detail) ? 'array' : typeof detail);
    for (const type of ['crInput', 'crChange']) el.addEventListener(type, (event) => log.push({ type, kind: kind((event as CustomEvent).detail) }));
  });
const events = (page: Page) => page.evaluate(() => (window as any).events as { type: string; kind: string }[]);

for (const { tag } of fields) {
  test(`${tag}: an interaction emits crInput, then a single crChange`, async ({ page }) => {
    await listen(page, tag);
    await interactions[tag](page);
    await expect.poll(async () => (await events(page)).filter((event) => event.type === 'crChange').length).toBe(1);
    const log = await events(page);
    const types = log.map((event) => event.type);
    expect(types.indexOf('crInput')).toBeGreaterThanOrEqual(0);
    expect(types.indexOf('crInput')).toBeLessThan(types.indexOf('crChange'));
    expect(new Set(log.map((event) => event.kind))).toEqual(new Set([detailKind[tag] ?? 'string']));
  });
}

test('a value changed by code emits nothing', async ({ page }) => {
  const values: Partial<Record<FieldTag, unknown>> = {
    'cr-input': 'Grace',
    'cr-textarea': 'Note',
    'cr-select': 'be',
    'cr-checkbox': 'oui',
    'cr-switch': 'oui',
    'cr-radio-group': 'express',
    'cr-slider': 80,
    'cr-rating': 4,
    'cr-quantity': 3,
    'cr-otp': '1234',
    'cr-date-picker': '2026-05-12',
    'cr-time-picker': '10:00',
    'cr-date-time': '2026-05-12T10:00',
    'cr-search': 'chaise',
    'cr-segmented': 'csv',
  };
  for (const [tag, value] of Object.entries(values) as [FieldTag, unknown][]) {
    await listen(page, tag);
    await field(page, tag).evaluate((el, value) => ((el as unknown as { value: unknown }).value = value), value);
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect(await events(page), tag).toEqual([]);
  }
});
