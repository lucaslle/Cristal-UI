import { expect, skipOn, test, type Page } from './fixtures';
import { a11yState, field, fields, form, formEntries, interactions, recordedEvents } from './fields';

const extras = (page: Page) => page.getByTestId('extras');
/** Ce que le navigateur ne doit jamais rendre : carte, code à usage unique, fichiers, mot de passe. */
const sensitive = (name: string) => /^r-(otp|card|file|password)/.test(name);
const keep = (entries: Record<string, string[]>, wanted: boolean) => Object.fromEntries(Object.entries(entries).filter(([name]) => sensitive(name) === wanted));
const ready = (page: Page) =>
  page.waitForFunction(() => document.documentElement.hasAttribute('data-hydrated') && [...document.querySelectorAll('*')].every((el) => !el.localName.startsWith('cr-') || el.classList.contains('hydrated')));

/** Remplit les 19 champs et les extras, part sur une autre page et revient par l'historique ; renvoie les valeurs d'avant le départ. */
const fillLeaveAndComeBack = async (page: Page) => {
  for (const { tag } of fields) await interactions[tag](page);
  await extras(page).locator('cr-input').getByRole('textbox').fill('secret-123');
  await extras(page).locator('cr-select').getByRole('combobox').click();
  for (const name of ['Français', 'Allemand']) await extras(page).locator('cr-select').getByRole('option', { name }).click();
  await page.keyboard.press('Escape');
  const date = extras(page).locator('cr-date-picker').getByRole('textbox');
  await date.fill('05/12/2026');
  await date.blur();
  const before = { ...(await formEntries(page)), ...(await formEntries(page, 'extras')) };
  // Les signaux émis pendant le retour sont comptés dès le chargement de la page.
  await page.addInitScript(() => {
    const log: string[] = ((window as any).recorded = []);
    for (const type of ['crInput', 'crChange']) document.addEventListener(type, (event) => log.push(`${type} ${(event.target as Element).localName}`), true);
  });
  await page.getByRole('link', { name: 'Étape suivante' }).click();
  await page.waitForURL('**/champs/restauration/suite');
  await page.goBack();
  await ready(page);
  return before;
};
const after = async (page: Page) => ({ ...(await formEntries(page)), ...(await formEntries(page, 'extras')) });

test.beforeEach(async ({ page }) => {
  await page.goto('/champs/restauration');
});

test('after going back, the card, the code, the files and the password are empty', async ({ page }) => {
  const before = await fillLeaveAndComeBack(page);
  expect(Object.keys(keep(before, true)).length).toBeGreaterThan(0);
  await expect.poll(async () => keep(await after(page), false)).not.toEqual({});
  const leaked = Object.entries(keep(await after(page), true)).filter(([, values]) => values.some(Boolean));
  expect(leaked).toEqual([]);
  await expect(extras(page).locator('cr-input').getByRole('textbox')).toHaveValue('');
});

test.describe('restoration', () => {
  skipOn(['firefox'], "Firefox retrouve l'état d'un champ par son rang parmi les éléments déjà définis : il perd ou mélange les états d'un formulaire de composants");

  test('after going back, the 16 restorable fields show and send what the person had entered', async ({ page }) => {
    const before = await fillLeaveAndComeBack(page);
    await expect.poll(async () => keep(await after(page), false)).toEqual(keep(before, false));
    await expect(field(page, 'cr-input').getByRole('textbox')).toHaveValue('Ada Lovelace');
    await expect(field(page, 'cr-textarea').getByRole('textbox')).toHaveValue('Livrer le matin');
    await expect(field(page, 'cr-search').getByRole('searchbox')).toHaveValue('lampe');
    await expect(field(page, 'cr-date-picker').getByRole('textbox')).toHaveValue('12/05/2026');
    await expect(extras(page).locator('cr-date-picker').getByRole('textbox')).toHaveValue('05/12/2026');
    expect((await after(page))['r-multi']).toEqual(['fr', 'de']);
  });

  test('a restoration shows no error and emits no event', async ({ page }) => {
    await fillLeaveAndComeBack(page);
    await expect(field(page, 'cr-input').getByRole('textbox')).toHaveValue('Ada Lovelace');
    for (const { tag } of fields) expect((await a11yState(page, tag)).error, tag).toBe('');
    expect(await recordedEvents(page)).toEqual([]);
  });

  test('a reset after a restoration goes back to the default values, not to the restored ones', async ({ page }) => {
    const initial = await formEntries(page);
    await fillLeaveAndComeBack(page);
    await expect(field(page, 'cr-input').getByRole('textbox')).toHaveValue('Ada Lovelace');
    await form(page).evaluate((el) => (el as HTMLFormElement).reset());
    await expect.poll(() => formEntries(page)).toEqual(initial);
  });
});
