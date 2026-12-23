import { expect, test } from './fixtures';
import { field, form, setAttr, type FieldTag } from './fields';

/**
 * Gestes faits d'une traite, avant tout rendu : une frappe par saisie du champ, puis les touches jusqu'à celle qui envoie.
 * La quantité et les étiquettes prennent la première Entrée pour valider la frappe, et envoient à la deuxième.
 */
const gestures: [FieldTag, string[], string[], Record<string, string>][] = [
  ['cr-input', ['Ada'], ['Enter'], { 'f-input': 'Ada' }],
  ['cr-textarea', ['Le matin'], ['Control+Enter'], { 'f-textarea': 'Le matin' }],
  ['cr-quantity', ['4'], ['Enter', 'Enter'], { 'f-quantity': '4' }],
  ['cr-quantity', [], ['ArrowUp', 'Enter'], { 'f-quantity': '2' }],
  ['cr-date-picker', ['12/05/2026'], ['Enter'], { 'f-date': '2026-05-12' }],
  ['cr-date-range', ['04/05/2026', '12/05/2026'], ['Enter'], { 'f-periode-start': '2026-05-04', 'f-periode-end': '2026-05-12' }],
  ['cr-time-picker', ['14h30'], ['Enter'], { 'f-heure': '14:30' }],
  ['cr-date-time', ['12/05/2026', '14h30'], ['Enter'], { 'f-moment': '2026-05-12T14:30' }],
  ['cr-tag-input', ['urgent'], ['Enter', 'Enter'], { 'f-tags': 'urgent' }],
  ['cr-search', ['lampe'], ['Enter'], { 'f-search': 'lampe' }],
];

for (const [tag, texts, keys, expected] of gestures) {
  test(`${tag}: ${[...texts, ...keys].join(', ')} in one go sends the last value, and a required field is not refused`, async ({ page }) => {
    await page.goto('/champs');
    await setAttr(page, tag, 'required', '');
    await form(page).evaluate((el) => el.addEventListener('submit', () => ((window as any).sent = Object.fromEntries(new FormData(el as HTMLFormElement)))));
    await field(page, tag).evaluate(
      (el, [texts, keys]) => {
        const inputs = [...el.shadowRoot!.querySelectorAll<HTMLInputElement>('input, textarea')];
        const init = { bubbles: true, composed: true, cancelable: true };
        texts.forEach((text, i) => {
          inputs[i].focus();
          inputs[i].value = text;
          inputs[i].dispatchEvent(new InputEvent('input', init));
        });
        const last = inputs[Math.max(0, texts.length - 1)];
        for (const key of keys) last.dispatchEvent(new KeyboardEvent('keydown', { ...init, key: key.replace('Control+', ''), ctrlKey: key.startsWith('Control+') }));
      },
      [texts, keys] as const,
    );
    expect(await page.evaluate(() => (window as any).sent)).toMatchObject(expected);
  });
}
