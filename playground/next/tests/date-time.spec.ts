import { expect, motionDone, test, type Page } from './fixtures';

test.use({ timezoneId: 'Europe/Paris' });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-11T12:00:00Z'));
  await page.goto('/temps');
});

const form = (page: Page, lang = 'fr') => page.getByTestId(`appointment-${lang}`);
const field = (page: Page) => form(page).locator('cr-date-time');
const date = (page: Page) => page.getByRole('textbox', { name: 'Rendez-vous date' });
const time = (page: Page) => page.getByRole('combobox', { name: 'Rendez-vous heure' });
const calendar = (page: Page) => page.getByRole('dialog');
const list = (page: Page) => page.getByRole('listbox', { name: 'Horaires proposés' });
const calendarButton = (page: Page) => field(page).getByRole('button', { name: /date/ });
const listButton = (page: Page) => field(page).getByRole('button', { name: 'Choisir une heure' });
const submit = (page: Page) => form(page).getByRole('button', { name: 'OK' }).click();
const sent = (page: Page) => form(page).getByTestId('moment-sent');
const signals = (page: Page) => form(page).getByTestId('signals');
const FORMAT = 'Format : JJ/MM/AAAA HH:MM';
const type = async (page: Page, day: string, hour: string) => {
  await date(page).fill(day);
  await time(page).fill(hour);
};

test('a date and a time typed with the keyboard alone give one value, in both languages', async ({ page }) => {
  await expect(date(page)).toHaveAccessibleDescription(FORMAT);
  await date(page).focus();
  await page.keyboard.type('12/1/2027');
  // Bouton du calendrier, puis l'heure : la liste et son bouton restent hors du parcours de Tab.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(time(page)).toBeFocused();
  await page.keyboard.type('14h30');
  await page.keyboard.press('Tab');
  await expect(date(page)).toHaveValue('12/01/2027');
  await expect(time(page)).toHaveValue('14:30');
  // Un signal à chaque frappe qui change la valeur, un seul quand le champ est quitté.
  await expect(signals(page)).toHaveText(/^(input[^,]*, )+change 2027-01-12T14:30$/);
  await submit(page);
  await expect(sent(page)).toHaveText('[["rdv","2027-01-12T14:30"]]');
  const english = form(page, 'en');
  await english.getByRole('textbox', { name: 'Appointment date' }).fill('1/12/2027');
  await english.getByRole('combobox', { name: 'Appointment time' }).fill('2:30 pm');
  await page.keyboard.press('Enter');
  await expect(english.getByRole('textbox')).toHaveValue('01/12/2027');
  await expect(english.getByRole('combobox')).toHaveValue('2:30 PM');
  await expect(english.getByTestId('moment-sent')).toHaveText('[["rdv","2027-01-12T14:30"]]');
});

test('the mouse picks a day then a time, and one panel closes the other', async ({ page }) => {
  const isOpen = () => expect.poll(() => field(page).evaluate((el) => el.matches(':state(open)')));
  await listButton(page).click();
  await expect(list(page)).toBeVisible();
  await isOpen().toBe(true);
  await page.keyboard.press('Escape');
  await isOpen().toBe(false);
  await listButton(page).click();
  await calendarButton(page).click();
  await expect(calendar(page)).toBeVisible();
  await expect(list(page)).toBeHidden();
  await listButton(page).click();
  await expect(calendar(page)).toBeHidden();
  await expect(list(page)).toBeVisible();
  await calendarButton(page).click();
  await calendar(page).getByRole('button', { name: 'mercredi 13 janvier 2027' }).click();
  await expect(calendar(page)).toBeHidden();
  await expect(time(page)).toHaveAccessibleDescription(FORMAT);
  await listButton(page).click();
  await list(page).getByRole('option', { name: '09:30' }).click();
  await expect(list(page)).toBeHidden();
  await expect(date(page)).toHaveValue('13/01/2027');
  await expect(time(page)).toHaveValue('09:30');
  await expect(signals(page)).toHaveText('input 2027-01-13T09:30, change 2027-01-13T09:30');
});

test('the keyboard picks a day then a time', async ({ page }) => {
  await calendarButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(calendar(page).getByRole('button', { name: 'mardi 12 janvier 2027' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(date(page)).toHaveValue('13/01/2027');
  await expect(calendar(page)).toBeHidden();
  await time(page).focus();
  await page.keyboard.press('ArrowDown');
  await expect(list(page)).toBeVisible();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(time(page)).toHaveValue('19:00');
  await expect(time(page)).toBeFocused();
  await expect(signals(page)).toHaveText('input 2027-01-13T19:00, change 2027-01-13T19:00');
});

test('a missing half is asked for when leaving the field, not before, and the focus moves only on submit', async ({ page }) => {
  await date(page).fill('13/01/2027');
  await listButton(page).click();
  await page.keyboard.press('Escape');
  await calendarButton(page).click();
  // Échap se joue dans le calendrier, qui s'ouvre et prend le focus au rendu suivant.
  await expect(calendar(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(calendar(page)).toBeHidden();
  await expect(time(page)).toHaveAccessibleDescription(FORMAT);
  await page.getByTestId('time').locator('input').click();
  await expect(time(page)).toHaveAccessibleDescription(`Saisissez aussi l’heure. ${FORMAT}`);
  await expect(time(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(date(page)).not.toHaveAttribute('aria-invalid');
  await expect(page.getByTestId('time').locator('input')).toBeFocused();
  await submit(page);
  await expect(time(page)).toBeFocused();
  await expect(sent(page)).toBeEmpty();
  await type(page, '', '14:30');
  await submit(page);
  await expect(date(page)).toBeFocused();
  await expect(date(page)).toHaveAccessibleDescription(`Saisissez aussi la date. ${FORMAT}`);
});

test('only the times left that day are offered', async ({ page }) => {
  for (const [day, first, count] of [['12/01/2027', '14:00', 11], ['13/01/2027', '09:00', 21]] as const) {
    await date(page).fill(day);
    await time(page).press('ArrowDown');
    const options = list(page).getByRole('option');
    await expect(options).toHaveCount(count);
    await expect(options.first()).toHaveText(first);
    await expect(options.last()).toHaveText('19:00');
    await page.keyboard.press('Escape');
    await expect(list(page)).toBeHidden();
  }
});

test('an hour outside the opening hours, an unavailable day or a changed date say what is wrong', async ({ page }) => {
  const refused = async (target: typeof date, message: string) => {
    await submit(page);
    await expect(target(page)).toBeFocused();
    await expect(target(page)).toHaveAccessibleDescription(`${message} ${FORMAT}`);
    await expect(sent(page)).toBeEmpty();
  };
  await type(page, '13/01/2027', '20:00');
  await refused(time, 'Choisissez une heure entre 09:00 et 19:00.');
  await type(page, '17/01/2027', '10:00');
  await refused(date, 'Cette date n’est pas disponible. Choisissez un autre jour.');
  // La date change après l'heure, qui devient impossible : elle reste affichée.
  await date(page).fill('12/01/2027');
  await refused(time, 'Choisissez une heure entre 14:00 et 19:00.');
  await expect(time(page)).toHaveValue('10:00');
  await time(page).fill('14:10');
  await submit(page);
  await expect(sent(page)).toHaveText('[["rdv","2027-01-12T14:10"]]');
});

test('a first day without any time left is unavailable in the calendar', async ({ page }) => {
  await field(page).evaluate((el) => el.setAttribute('min', '2027-01-12T20:00'));
  await calendarButton(page).click();
  const first = calendar(page).getByRole('button', { name: 'mardi 12 janvier 2027' });
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  await expect(calendar(page)).toBeVisible();
});

test('a value set by the page fills both halves, and the field fits a 320 px screen', async ({ page }) => {
  await field(page).evaluate((el: HTMLElement & { value: string }) => (el.value = '2027-01-14T11:15'));
  await expect(date(page)).toHaveValue('14/01/2027');
  await expect(time(page)).toHaveValue('11:15');
  await expect(signals(page)).toBeEmpty();
  await page.setViewportSize({ width: 320, height: 640 });
  await motionDone(page);
  expect(await field(page).evaluate((el) => el.shadowRoot!.querySelector('.moment')!.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
