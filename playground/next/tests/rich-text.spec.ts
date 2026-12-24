import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from './fixtures';

const editor = (page: Page, id = 'rich') => page.getByTestId(id);
const area = (page: Page, id = 'rich') => editor(page, id).getByRole('textbox', { name: id === 'rich-en' ? 'Product description' : 'Description du produit' });
const tool = (page: Page, name: string) => editor(page).getByRole('button', { name, exact: true });
const value = (page: Page) => editor(page).evaluate((el: HTMLElement & { value: string }) => el.value);
const mod = process.platform === 'darwin' ? 'Meta' : 'Control';

/** Place le curseur dans le texte donné, au milieu du mot. */
const caretIn = async (page: Page, text: string) => {
  await area(page).getByText(text, { exact: false }).first().click();
};

test.beforeEach(async ({ page }) => {
  await page.goto('/avances');
  await editor(page).scrollIntoViewIfNeeded();
});

test('the field is a named multi-line textbox, described by its hint', async ({ page }) => {
  await expect(area(page)).toHaveAttribute('aria-multiline', 'true');
  await expect(area(page)).toHaveAccessibleDescription('Gras, italique, listes et liens.');
  await expect(editor(page).getByRole('toolbar', { name: 'Mise en forme' })).toBeVisible();
});

test('bold and italic by button and shortcut, pressed where the caret is (US4-1)', async ({ page }) => {
  await caretIn(page, 'grès');
  await expect(tool(page, 'Gras')).toHaveAttribute('aria-pressed', 'true');
  await caretIn(page, 'faite à la main');
  await expect(tool(page, 'Gras')).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('End');
  await page.keyboard.press(`${mod}+b`);
  await page.keyboard.type(' Solide');
  await page.keyboard.press(`${mod}+i`);
  await page.keyboard.type(' et belle');
  // Le navigateur tape une espace insécable en tête de texte, d'où \s.
  await expect.poll(() => value(page)).toMatch(/<strong>\sSolide<em>\set belle<\/em><\/strong>/);
  await expect(tool(page, 'Italique')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Shift+Home');
  await tool(page, 'Italique').click();
  await expect(area(page)).toBeFocused();
});

test('lists by button and shortcut; Enter on an empty item leaves the list (US4-2)', async ({ page }) => {
  await caretIn(page, 'faite à la main');
  await page.keyboard.press(`${mod}+Shift+Digit7`);
  await expect.poll(() => value(page)).toMatch(/^<ol><li>Une tasse/);
  await tool(page, 'Liste numérotée').click();
  await expect.poll(() => value(page)).toMatch(/^<p>Une tasse/);
  await caretIn(page, '30 cl');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Lave-vaisselle');
  await expect.poll(() => value(page)).toContain('<li>30 cl</li><li>Lave-vaisselle</li>');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Fin');
  await expect.poll(() => value(page)).toMatch(/<\/ul><p>Fin<\/p>/);
  // Remis en liste, « Fin » rejoint la liste juste au-dessus.
  await tool(page, 'Liste à puces').click();
  await expect.poll(() => value(page)).toMatch(/<li>Lave-vaisselle<\/li><li>Fin<\/li><\/ul>/);
});

test('Ctrl+K adds a link, edits it, removes it; javascript: is refused (US4-3)', async ({ page }) => {
  await caretIn(page, 'faite à la main');
  await page.keyboard.press('End');
  await page.keyboard.press(`${mod}+k`);
  const address = editor(page).getByRole('textbox', { name: 'Adresse du lien' });
  await expect(address).toBeFocused();
  await address.fill('javascript:alert(1)');
  await address.press('Enter');
  await expect(editor(page)).toContainText('Adresse refusée');
  await address.fill('https://exemple.fr');
  await address.press('Enter');
  await expect.poll(() => value(page)).toContain('<a href="https://exemple.fr">https://exemple.fr</a>');
  await caretIn(page, 'Voir la tasse');
  await expect(tool(page, 'Lien')).toHaveAttribute('aria-pressed', 'true');
  await tool(page, 'Lien').click();
  await expect(address).toHaveValue('https://exemple.fr/tasse');
  await address.fill('/tasses');
  await editor(page).getByRole('button', { name: 'Appliquer' }).click();
  await expect.poll(() => value(page)).toContain('<a href="/tasses">Voir la tasse</a>');
  await caretIn(page, 'Voir la tasse');
  await page.keyboard.press(`${mod}+k`);
  await editor(page).getByRole('button', { name: 'Retirer le lien' }).click();
  await expect.poll(() => value(page)).toContain('<p>Voir la tasse</p>');
});

test('the refused address message is in English on an English page', async ({ page }) => {
  await area(page, 'rich-en').click();
  await page.keyboard.press(`${mod}+k`);
  const address = editor(page, 'rich-en').getByRole('textbox', { name: 'Link address' });
  await address.fill('data:text/html,x');
  await address.press('Enter');
  await expect(editor(page, 'rich-en')).toContainText('Address refused');
});

test('the toolbar is one Tab stop, the arrows move between its buttons (FR-025)', async ({ page }) => {
  await editor(page).getByRole('button', { name: 'Gras' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tool(page, 'Italique')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(area(page)).toBeFocused();
});

test('a Word paste keeps only the allowed formats, and Ctrl+Z undoes it (US4-4)', async ({ page }) => {
  const word = readFileSync(resolve(__dirname, 'paste/word.html'), 'utf8');
  await caretIn(page, '30 cl');
  await page.keyboard.press('End');
  await area(page).evaluate((el, html) => {
    const data = new DataTransfer();
    data.setData('text/html', html);
    data.setData('text/plain', 'Tasse');
    // Firefox vide le clipboardData donné au constructeur : on le pose sur l'événement.
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: data });
    el.dispatchEvent(event);
  }, word);
  await expect.poll(() => value(page)).toContain('Tasse en grès');
  expect(await value(page)).not.toMatch(/style|class|<img|<h1|<table|<span/);
  await expect(area(page).locator('img')).toHaveCount(0);
  await page.keyboard.press(`${mod}+z`);
  await expect.poll(() => value(page)).not.toContain('Tasse en grès');
});

test('Ctrl+Z and Ctrl+Shift+Z undo and redo a format (FR-026)', async ({ page }) => {
  await caretIn(page, '30 cl');
  await page.keyboard.press('End');
  await page.keyboard.press('Shift+Home');
  await page.keyboard.press(`${mod}+b`);
  await expect.poll(() => value(page)).toContain('<li><strong>30 cl</strong></li>');
  const bold = await value(page);
  await page.keyboard.press(`${mod}+z`);
  await expect.poll(() => value(page)).not.toBe(bold);
  await page.keyboard.press(`${mod}+Shift+z`);
  await expect.poll(() => value(page)).toBe(bold);
});

test('a dirty value is cleaned: text kept, no image, nothing run', async ({ page }) => {
  await expect(editor(page, 'rich-dirty').getByText('Titre')).toBeVisible();
  await expect(editor(page, 'rich-dirty').locator('img, script')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { hacked?: number }).hacked)).toBeUndefined();
});

test('the cleaned HTML is sent; empty and required blocks; reset restores (FR-020)', async ({ page }) => {
  await page.getByRole('button', { name: 'Enregistrer la fiche' }).click();
  await expect(page.getByTestId('rich-data')).toContainText('<strong>grès</strong>');
  await area(page).click();
  await page.keyboard.press(`${mod}+a`);
  await page.keyboard.press('Delete');
  await expect.poll(() => value(page)).toBe('');
  await page.getByRole('button', { name: 'Enregistrer la fiche' }).click();
  await expect(area(page)).toHaveAttribute('aria-invalid', 'true');
  await page.getByTestId('rich-form').evaluate((form: HTMLFormElement) => form.reset());
  await expect(area(page)).toContainText('Une tasse en grès');
  expect(await value(page)).toContain('<strong>grès</strong>');
});

test('crChange fires once focus leaves after a change', async ({ page }) => {
  await caretIn(page, 'faite à la main');
  await page.keyboard.type('!');
  await expect(page.getByTestId('rich-change')).toHaveText('');
  await page.getByRole('button', { name: 'Enregistrer la fiche' }).focus();
  await expect(page.getByTestId('rich-change')).toContainText('!');
});
