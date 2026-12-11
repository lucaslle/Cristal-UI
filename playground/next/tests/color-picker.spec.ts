import { expect, test, type Page } from './fixtures';

const picker = (page: Page, id = 'color') => page.getByTestId(id);
const area = (page: Page) => picker(page).getByRole('slider', { name: 'Saturation et luminosité' });
const text = (page: Page, id = 'color') => picker(page, id).getByRole('textbox');
const open = async (page: Page) => {
  await picker(page).getByRole('button', { name: /^Choisir une couleur/ }).click();
  await expect(area(page)).toBeFocused();
};

test.beforeEach(async ({ page }) => {
  await page.goto('/avances');
  await picker(page).scrollIntoViewIfNeeded();
});

test('the preview button opens the panel, Escape closes it and gives focus back (US3-1)', async ({ page }) => {
  const button = picker(page).getByRole('button', { name: 'Choisir une couleur, cyan foncé, #0f766e' });
  await button.click();
  await expect(area(page)).toBeFocused();
  await expect(picker(page).getByRole('slider', { name: 'Teinte' })).toBeVisible();
  await expect(picker(page).getByRole('group', { name: 'Couleurs proposées' }).getByRole('button')).toHaveCount(6);
  await expect(text(page)).toHaveValue('#0f766e');
  await page.keyboard.press('Escape');
  await expect(area(page)).toBeHidden();
  await expect(button).toBeFocused();
});

test('Tab out of the panel goes on to the next field and closes the panel', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Enregistrer le thème' })).toBeFocused();
  await expect(area(page)).toBeHidden();
});

test('the arrows move the area, described in words, and commit at once (US3-2)', async ({ page }) => {
  await open(page);
  await expect(area(page)).toHaveAttribute('aria-valuetext', 'cyan foncé, saturation 87 %, luminosité 46 %, #0f766e');
  await page.keyboard.press('ArrowRight');
  await expect(area(page)).toHaveAttribute('aria-valuenow', '88');
  await page.keyboard.press('Shift+ArrowUp');
  await expect(area(page)).toHaveAttribute('aria-valuetext', /saturation 88 %, luminosité 56 %, #/);
  await expect(page.getByTestId('color-input')).toHaveText(await text(page).inputValue());
  await expect(page.getByTestId('color-change')).toHaveText(await text(page).inputValue());
});

test('dragging in the area reports on the way and commits at release (US3-2)', async ({ page }) => {
  await open(page);
  const box = (await area(page).boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.1);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5, { steps: 4 });
  await expect(page.getByTestId('color-input')).not.toHaveText('');
  await expect(page.getByTestId('color-change')).toHaveText('');
  await page.mouse.up();
  await expect(page.getByTestId('color-change')).toHaveText(await text(page).inputValue());
  await expect(area(page)).toHaveAttribute('aria-valuenow', '50');
});

test('the native hue bar changes the hue, named in words', async ({ page }) => {
  await open(page);
  const hue = picker(page).getByRole('slider', { name: 'Teinte' });
  await hue.fill('0');
  await expect(hue).toHaveAttribute('aria-valuetext', 'rouge foncé');
  await expect(text(page)).toHaveValue(/^#7/);
});

test('a swatch is chosen by click or Enter and marked as pressed (US3-3)', async ({ page }) => {
  await open(page);
  const blue = picker(page).getByRole('button', { name: 'bleu, #1d4ed8', exact: true });
  await blue.click();
  await expect(blue).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('color-change')).toHaveText('#1d4ed8');
  const purple = picker(page).getByRole('button', { name: /^violet.*#7c3aed$/ });
  await purple.focus();
  await page.keyboard.press('Enter');
  await expect(purple).toHaveAttribute('aria-pressed', 'true');
  await expect(blue).toHaveAttribute('aria-pressed', 'false');
});

test('the text field takes 3 or 6 digits, with or without #, in any case (US3-4, SC-004)', async ({ page }) => {
  for (const [typed, value] of [['#1D4ED8', '#1d4ed8'], ['be123c', '#be123c'], ['#0f7', '#00ff77']]) {
    await text(page).fill(typed);
    await text(page).press('Tab');
    await expect(text(page)).toHaveValue(value);
    await expect(page.getByTestId('color-change')).toHaveText(value);
    await expect(picker(page).getByRole('button', { name: new RegExp(`^Choisir une couleur, .*${value}$`) })).toBeVisible();
  }
});

test('an invalid entry shows the message and keeps the previous color', async ({ page }) => {
  await text(page).fill('teal');
  await text(page).press('Tab');
  await expect(picker(page)).toContainText('Couleur hexadécimale attendue, par exemple #0f766e.');
  await expect(picker(page).getByRole('button', { name: /^Choisir une couleur, .*#0f766e$/ })).toBeVisible();
  await text(page, 'color-en').fill('#12');
  await text(page, 'color-en').press('Tab');
  await expect(picker(page, 'color-en')).toContainText('Expected a hexadecimal color, for example #0f766e.');
});

test('the contrast is shown, then announced after a pause (US3-5)', async ({ page }) => {
  await page.clock.install();
  await page.goto('/avances');
  await expect(picker(page)).toContainText('Contraste 5,5:1 conforme AA');
  const live = picker(page).locator('[aria-live="polite"]');
  await text(page).fill('#99f6e4');
  await expect(picker(page)).toContainText('Contraste 1,3:1 non conforme AA');
  await expect(live).toHaveText('');
  await page.clock.runFor(600);
  await expect(live).toHaveText('Contraste 1,3:1 non conforme AA');
  await expect(picker(page, 'color-bad-ref')).not.toContainText('Contraste');
});

test('the color is sent with the form, and required blocks an empty one (FR-020)', async ({ page }) => {
  await page.getByRole('button', { name: 'Enregistrer le thème' }).click();
  await expect(page.getByTestId('color-data')).toHaveText('primary=#0f766e');
  await text(page).fill('');
  await text(page).press('Tab');
  await page.getByRole('button', { name: 'Enregistrer le thème' }).click();
  await expect(page.getByTestId('color-data')).toHaveText('primary=#0f766e');
  await expect(text(page)).toHaveAttribute('aria-invalid', 'true');
});

test('form.reset() gives back the starting color', async ({ page }) => {
  await picker(page).getByRole('button', { name: /^Choisir une couleur/ }).click();
  await picker(page).getByRole('button', { name: 'bleu, #1d4ed8', exact: true }).click();
  await page.getByTestId('color-form').evaluate((form: HTMLFormElement) => form.reset());
  await expect(text(page)).toHaveValue('#0f766e');
});

test('a color set by the code updates the preview without events', async ({ page }) => {
  await page.getByTestId('color-set').click();
  await expect(picker(page).getByRole('button', { name: 'Choisir une couleur, bleu, #1d4ed8' })).toBeVisible();
  await expect(text(page)).toHaveValue('#1d4ed8');
  await expect(page.getByTestId('color-input')).toHaveText('');
  await expect(page.getByTestId('color-change')).toHaveText('');
});

test('readonly, disabled and size follow the other fields', async ({ page }) => {
  await text(page, 'color-readonly').focus();
  await expect(text(page, 'color-readonly')).toHaveAttribute('readonly', '');
  await expect(picker(page, 'color-readonly').getByRole('button')).toBeDisabled();
  await expect(text(page, 'color-disabled')).toBeDisabled();
  const small = (await picker(page, 'color-small').getByRole('button').boundingBox())!.height;
  const medium = (await picker(page).getByRole('button', { name: /^Choisir/ }).boundingBox())!.height;
  expect(small).toBeLessThan(medium);
});
