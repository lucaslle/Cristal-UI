import { expect, test, type Page } from './fixtures';

// Le jour courant est fixé (10 mars 2025 à Paris) : les tests ne dépendent ni de la date ni du fuseau de la machine.
test.use({ timezoneId: 'Europe/Paris' });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2025-03-10T12:00:00Z'));
  await page.goto('/temps');
});

const from = (page: Page) => page.getByRole('textbox', { name: 'Période de commande du' });
const to = (page: Page) => page.getByRole('textbox', { name: 'Période de commande au' });
const toggle = (page: Page) => page.getByTestId('range').getByRole('button', { name: 'Choisir une période' });
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Choisir une période' });
const day = (page: Page, name: RegExp) => dialog(page).getByRole('button', { name });
const submit = async (page: Page) => {
  await page.getByRole('button', { name: 'Filtrer' }).click();
  return page.getByTestId('sent');
};

test('two dates typed in the French format are shown formatted and sent as two ISO dates', async ({ page }) => {
  await expect(from(page)).toHaveAccessibleDescription('Format : JJ/MM/AAAA');
  await expect(to(page)).toHaveAccessibleDescription('Format : JJ/MM/AAAA');
  await from(page).fill('1/3/2025');
  await to(page).fill('15.03.2025');
  await to(page).press('Tab');
  await expect(from(page)).toHaveValue('01/03/2025');
  // Le premier Tab mène au bouton du calendrier, encore dans le champ ; le second quitte le champ et valide la période.
  await page.keyboard.press('Tab');
  await expect(to(page)).toHaveValue('15/03/2025');
  await expect(page.getByTestId('range-value')).toHaveText('{"start":"2025-03-01","end":"2025-03-15"}');
  await expect(await submit(page)).toContainText('["periode-start","2025-03-01"],["periode-end","2025-03-15"]');
});

test('the calendar marks the start, the end and the days between, then closes', async ({ page }) => {
  await toggle(page).click();
  await expect(dialog(page)).toBeVisible();
  await day(page, /^samedi 1 mars 2025/).click();
  await expect(dialog(page)).toBeVisible();
  await day(page, /^samedi 15 mars 2025/).click();
  await expect(dialog(page)).toBeHidden();
  await expect(from(page)).toHaveValue('01/03/2025');
  await expect(to(page)).toHaveValue('15/03/2025');
  await toggle(page).click();
  const selected = dialog(page).locator('[role="gridcell"][aria-selected="true"]');
  await expect(selected).toHaveCount(15);
  await expect(day(page, /^samedi 1 mars 2025, début de la période$/)).toHaveAttribute('data-mark', 'start');
  await expect(day(page, /^samedi 15 mars 2025, fin de la période$/)).toHaveAttribute('data-mark', 'end');
  // Début et fin ne se distinguent pas des jours compris par la couleur seule : la graisse change.
  const weight = (name: RegExp) => day(page, name).evaluate((button) => getComputedStyle(button).fontWeight);
  expect(await weight(/^samedi 1 mars 2025/)).not.toBe(await weight(/^samedi 8 mars 2025/));
});

test('the keyboard picks the period too, and a later then earlier day is put back in order', async ({ page }) => {
  await toggle(page).click();
  await expect(day(page, /^lundi 10 mars 2025/)).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeHidden();
  await expect(from(page)).toHaveValue('08/03/2025');
  await expect(to(page)).toHaveValue('10/03/2025');
});

test('days outside the bounds are crossed out and disabled', async ({ page }) => {
  await page.getByTestId('range').evaluate((el) => el.setAttribute('min', '2025-03-05'));
  await toggle(page).click();
  await expect(day(page, /^mardi 4 mars 2025/)).toBeDisabled();
  await expect(day(page, /^mercredi 5 mars 2025/)).toBeEnabled();
});

test('a missing end in a required period, or an end before the start, blocks the form with a message', async ({ page }) => {
  await page.getByTestId('range').evaluate((el) => el.setAttribute('required', ''));
  await from(page).fill('01/03/2025');
  await submit(page);
  await expect(to(page)).toBeFocused();
  await expect(to(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(to(page)).toHaveAccessibleDescription(/Saisissez la date de fin\./);
  await expect(page.getByTestId('sent')).toBeEmpty();
  await to(page).fill('01/02/2025');
  await to(page).blur();
  await expect(to(page)).toHaveAccessibleDescription(/La date de fin doit suivre la date de début\./);
});

test('a missing end is not asked for while the person is still in the field, only when leaving it', async ({ page }) => {
  await page.getByTestId('range').evaluate((el) => el.setAttribute('required', ''));
  const silent = () => expect(to(page)).toHaveAccessibleDescription('Format : JJ/MM/AAAA');
  const leave = async () => {
    await page.getByTestId('time').locator('input').click();
    await expect(to(page)).toHaveAccessibleDescription(/Saisissez la date de fin\./);
  };
  await from(page).click();
  await page.keyboard.type('1/3/2025');
  await page.keyboard.press('Tab');
  await expect(to(page)).toBeFocused();
  await expect(from(page)).toHaveValue('01/03/2025');
  await silent();
  await toggle(page).click();
  await expect(day(page, /^samedi 1 mars 2025/)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await silent();
  await leave();
  // Le premier jour choisi au calendrier ne réclame pas non plus la fin.
  await page.goto('/temps');
  await page.getByTestId('range').evaluate((el) => el.setAttribute('required', ''));
  await toggle(page).click();
  await day(page, /^lundi 3 mars 2025/).click();
  await expect(from(page)).toHaveValue('03/03/2025');
  await silent();
  await page.keyboard.press('Escape');
  await silent();
  await leave();
});

test('every date accepted by the date picker is accepted and shown the same way, in both languages', async ({ page }) => {
  const cases = { fr: ['1/3/2025', '01.03.2025', '1 3 2025', '31/02/2025', '2025-03-01', '15/3/25'], en: ['3/1/2025', '03.01.2025', '2/31/2025', '12/25/2025'] };
  for (const [lang, texts] of Object.entries(cases)) {
    const [range, witness] = lang === 'fr' ? ['range', 'witness'] : ['range-en', 'witness-en'];
    for (const text of texts) {
      const start = page.getByTestId(range).locator('input').first();
      const single = page.getByTestId(witness).locator('input');
      // Champs vidés entre deux cas : retaper la même date autrement, d'un coup, n'est pas ce qui est comparé ici.
      for (const input of [start, single]) await input.fill('');
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      // Tab quitte le champ comme une personne : la date est remise au format.
      await start.fill(text);
      await start.press('Tab');
      await single.fill(text);
      await single.press('Tab');
      // Les deux champs se remettent au format au rendu suivant : on laisse passer deux images avant de comparer.
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const shown = (input: typeof start) => Promise.all([input.inputValue(), input.getAttribute('aria-invalid')]);
      expect(await shown(start), `${lang} ${text}`).toEqual(await shown(single));
    }
  }
});

test.describe('shortcuts', () => {
  const preset = (page: Page, name: string) => dialog(page).getByRole('button', { name, exact: true });

  test('"Last 7 days" fills the period in two actions, from today included', async ({ page }) => {
    await toggle(page).click();
    await preset(page, '7 derniers jours').click();
    await expect(dialog(page)).toBeHidden();
    await expect(from(page)).toHaveValue('04/03/2025');
    await expect(to(page)).toHaveValue('10/03/2025');
    await expect(page.getByTestId('range-value')).toHaveText('{"start":"2025-03-04","end":"2025-03-10"}');
  });

  test('a custom shortcut fills its own period, and the matching shortcut is marked when the calendar opens again', async ({ page }) => {
    await toggle(page).click();
    await preset(page, "Soldes d'hiver").click();
    await expect(from(page)).toHaveValue('08/01/2025');
    await expect(to(page)).toHaveValue('04/02/2025');
    await toggle(page).click();
    await expect(preset(page, "Soldes d'hiver")).toHaveAttribute('aria-pressed', 'true');
    await expect(preset(page, '7 derniers jours')).toHaveAttribute('aria-pressed', 'false');
  });

  test('a shortcut outside the allowed dates is disabled, and the ready-made ones are translated', async ({ page }) => {
    await page.getByTestId('range').evaluate((el) => el.setAttribute('min', '2025-03-05'));
    await toggle(page).click();
    await expect(preset(page, '30 derniers jours')).toHaveAttribute('aria-disabled', 'true');
    await expect(preset(page, 'Aujourd’hui')).not.toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Escape');
    await page.getByTestId('range-en').getByRole('button', { name: 'Choose a period' }).click();
    await expect(page.getByRole('dialog', { name: 'Choose a period' }).getByRole('button', { name: 'Last 7 days', exact: true })).toBeVisible();
  });
});

test('the same value retyped another way, the field left at once, is shown formatted again (date picker, range, time)', async ({ page }) => {
  const cases = [
    [page.getByTestId('witness').locator('input'), '1/3/2025', '01.03.2025', '01/03/2025'],
    [page.getByTestId('range').locator('input').first(), '1/3/2025', '01.03.2025', '01/03/2025'],
    [page.getByTestId('time').locator('input'), '14:30', '14h30', '14:30'],
  ] as const;
  for (const [input, first, again, shown] of cases) {
    await input.fill(first);
    await input.press('Tab');
    await expect(input).toHaveValue(shown);
    // Sans attendre de rendu entre la frappe et le départ du champ.
    await input.fill(again);
    await input.press('Tab');
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await expect(input).toHaveValue(shown);
  }
});
