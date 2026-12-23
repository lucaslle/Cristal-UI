import { expect, test } from './fixtures';

/** Champs obligatoires, laissés vides ou avec une saisie fausse. */
const fields: [tag: string, attributes: string, text: string, content?: string][] = [
  ['cr-input', 'type="email"', 'lucas'],
  ['cr-textarea', 'value="a"', ''],
  ['cr-tag-input', '', ''],
  ['cr-quantity', 'value="3"', ''],
  ['cr-date-picker', '', 'zz'],
  ['cr-date-range', '', 'zz'],
  ['cr-time-picker', '', 'zz'],
  ['cr-date-time', '', 'zz'],
  ['cr-color-picker', '', 'zz'],
  ['cr-rich-text', 'value="<p>a</p>"', ''],
  ['cr-otp', '', '1'],
  ['cr-card-input', '', '4'],
  ['cr-field', '', 'lucas', '<input type="email">'],
];

/** L'erreur d'un champ qu'on quitte décale la page : affichée pendant l'appui, elle ferait perdre le clic. */
for (const [tag, attributes, text, content = ''] of fields) {
  test(`${tag}: leaving the field by pressing a button does not move the button before release`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate(
      ([tag, attributes, content]) => {
        document.body.innerHTML = `<form style="max-width:400px"><${tag} label="Champ" name="champ" required ${attributes}>${content}</${tag}><button type="button" id="go">Suite</button></form>`;
        document.getElementById('go')!.addEventListener('click', () => (document.title = 'cliqué'));
      },
      [tag, attributes, content] as const,
    );
    const field = page.locator(tag);
    await expect(field).toHaveClass(/hydrated/);
    await field.locator('input:visible, textarea:visible, [contenteditable="true"]').first().click();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.type(text);
    const button = page.locator('#go');
    await button.hover();
    const before = await button.boundingBox();
    await page.mouse.down();
    await page.waitForTimeout(150);
    expect(await button.boundingBox()).toEqual(before);
    await page.mouse.up();
    await expect(page).toHaveTitle('cliqué');
    await expect(field.locator('[aria-invalid="true"]').first()).toBeVisible();
  });
}
