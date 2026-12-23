import { expect, motionDone, test, type Page } from './fixtures';

test.use({ timezoneId: 'Europe/Paris', hasTouch: true });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-08T12:00:00Z'));
  await page.goto('/temps');
});

type Field = HTMLElement & { value: string; validity: ValidityState };

const MESSAGE = 'Cette date n’est pas disponible. Choisissez un autre jour.';
const field = (page: Page) => page.getByTestId('delivery');
const input = (page: Page) => page.getByRole('textbox', { name: 'Date de livraison' });
const range = (page: Page) => page.getByTestId('closed-range');
const calendar = (page: Page) => page.getByRole('dialog');
const day = (page: Page, name: string) => calendar(page).getByRole('button', { name, exact: true });
/** Le calendrier ouvert et immobile : un clic forcé, sur un jour refusé, n'attend pas la fin de l'animation. */
const openCalendar = async (page: Page, id: string) => {
  await page.getByTestId(id).locator('.toggle').click();
  await expect(calendar(page)).toBeVisible();
  await motionDone(page);
};
const submit = (page: Page) => page.getByRole('button', { name: 'Livrer' }).click();
const crossed = (page: Page) =>
  calendar(page).evaluate((panel) => [...panel.querySelectorAll('.day')].filter((day) => getComputedStyle(day).textDecorationLine === 'line-through').map((day) => Number(day.textContent)));

test('weekends and the given dates are crossed out in every month, and a click or a tap on them changes nothing', async ({ page }) => {
  await openCalendar(page, 'delivery');
  expect(await crossed(page)).toEqual([5, 6, 12, 13, 19, 20, 25, 26, 27]);
  await day(page, 'samedi 19 décembre 2026').click({ force: true });
  await day(page, 'vendredi 25 décembre 2026').tap({ force: true });
  await expect(calendar(page)).toBeVisible();
  await expect(input(page)).toHaveValue('18/12/2026');
  await calendar(page).getByRole('button', { name: 'Mois suivant' }).click();
  await expect(calendar(page).getByRole('grid', { name: 'janvier 2027' })).toBeVisible();
  expect(await crossed(page)).toEqual([2, 3, 9, 10, 16, 17, 23, 24, 30, 31]);
  await day(page, 'lundi 4 janvier 2027').click();
  await expect(input(page)).toHaveValue('04/01/2027');
});

test('the arrows reach an unavailable day, announced as such, and Enter or Space does not pick it', async ({ page }) => {
  await openCalendar(page, 'delivery');
  await expect(day(page, 'vendredi 18 décembre 2026')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  const saturday = day(page, 'samedi 19 décembre 2026');
  await expect(saturday).toBeFocused();
  await expect(saturday).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(calendar(page)).toBeVisible();
  await expect(input(page)).toHaveValue('18/12/2026');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(input(page)).toHaveValue('21/12/2026');
  await expect(calendar(page)).toBeHidden();
});

test('an unavailable date typed or set by the page is kept, with its own message, and blocks the form', async ({ page }) => {
  await input(page).fill('25/12/2026');
  await input(page).press('Tab');
  await expect(input(page)).toHaveAccessibleDescription(new RegExp(MESSAGE));
  await submit(page);
  await expect(page.getByTestId('delivery-sent')).toBeEmpty();
  await expect(input(page)).toBeFocused();
  await expect(input(page)).toHaveValue('25/12/2026');
  await field(page).evaluate((el) => ((el as Field).value = '2026-12-26'));
  await expect(input(page)).toHaveValue('26/12/2026');
  await expect(input(page)).toHaveAccessibleDescription(new RegExp(MESSAGE));
  expect(await field(page).evaluate((el: Field) => [el.value, el.validity.valid])).toEqual(['2026-12-26', false]);
  const english = page.getByRole('textbox', { name: 'Delivery date' });
  await english.fill('12/25/2026');
  await english.press('Tab');
  await expect(english).toHaveAccessibleDescription(/This date is not available\. Choose another day\./);
});

test('the calendar opens on today even when unavailable, and still moves through a fully unavailable month', async ({ page }) => {
  await field(page).evaluate((el) => {
    el.setAttribute('value', '');
    el.setAttribute('unavailable', 'monday tuesday wednesday thursday friday saturday sunday');
  });
  await openCalendar(page, 'delivery');
  await expect(day(page, 'mardi 8 décembre 2026')).toBeFocused();
  await expect(day(page, 'mardi 8 décembre 2026')).toHaveAttribute('aria-disabled', 'true');
  expect(await crossed(page)).toHaveLength(31);
  await page.keyboard.press('PageDown');
  await expect(day(page, 'vendredi 8 janvier 2027')).toBeFocused();
});

test('changing the unavailable days updates the open calendar and the validity, not the value nor the focus', async ({ page }) => {
  await openCalendar(page, 'delivery');
  await field(page).evaluate((el) => el.setAttribute('unavailable', 'friday 2026-02-31 nimporte'));
  await expect(day(page, 'vendredi 18 décembre 2026')).toHaveAttribute('aria-disabled', 'true');
  await expect(day(page, 'vendredi 18 décembre 2026')).toBeFocused();
  expect(await crossed(page)).toEqual([4, 11, 18, 25]);
  expect(await field(page).evaluate((el: Field) => [el.value, el.validity.valid])).toEqual(['2026-12-18', false]);
});

test('a period may cross unavailable days, but neither starts nor ends on one', async ({ page }) => {
  await openCalendar(page, 'closed-range');
  await day(page, 'samedi 5 décembre 2026').click({ force: true });
  await expect(range(page).locator('input').first()).toHaveValue('');
  await day(page, 'jeudi 10 décembre 2026').click();
  await day(page, 'samedi 12 décembre 2026').click({ force: true });
  await expect(range(page).locator('input').last()).toHaveValue('');
  // Au clavier : du jeudi au samedi, refusé ; jusqu'au mardi, accepté.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(calendar(page)).toBeVisible();
  for (let step = 0; step < 3; step++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(calendar(page)).toBeHidden();
  await expect(range(page).locator('input').last()).toHaveValue('15/12/2026');
  await submit(page);
  await expect(page.getByTestId('delivery-sent')).toContainText('["location-start","2026-12-10"],["location-end","2026-12-15"]');
  await range(page).locator('input').last().fill('19/12/2026');
  await submit(page);
  await expect(range(page).locator('input').last()).toBeFocused();
  await expect(range(page).locator('input').last()).toHaveAccessibleDescription(new RegExp(MESSAGE));
});

test('a shortcut that ends on an unavailable day is disabled', async ({ page }) => {
  await openCalendar(page, 'closed-range');
  const blocked = calendar(page).getByRole('button', { name: "Jusqu'au samedi" });
  await expect(blocked).toHaveAttribute('aria-disabled', 'true');
  await blocked.click({ force: true });
  await expect(calendar(page)).toBeVisible();
  await calendar(page).getByRole('button', { name: 'Semaine du 14' }).click();
  await expect(range(page).locator('input').last()).toHaveValue('18/12/2026');
});
