import { expect, test, type Page } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/temps');
});

const time = (page: Page) => page.getByRole('combobox', { name: 'Heure de retrait' });
const timeEn = (page: Page) => page.getByRole('combobox', { name: 'Pickup time' });
const list = (page: Page) => page.getByRole('listbox', { name: 'Horaires proposés' });
const submit = async (page: Page) => {
  await page.getByRole('button', { name: 'Filtrer' }).click();
  return page.getByTestId('sent');
};

test('a time typed freely is shown in French and sent as HH:MM', async ({ page }) => {
  await expect(time(page)).toHaveAccessibleDescription('Format : HH:MM');
  await time(page).fill('14h30');
  await time(page).press('Tab');
  await expect(time(page)).toHaveValue('14:30');
  await expect(page.getByTestId('time-value')).toHaveText('14:30');
  await expect(await submit(page)).toContainText('["retrait","14:30"]');
});

test('in English the time is shown with AM and PM, and still sent on 24 hours', async ({ page }) => {
  await expect(timeEn(page)).toHaveAccessibleDescription('Format: HH:MM AM/PM');
  await timeEn(page).fill('2:30 pm');
  await timeEn(page).press('Tab');
  await expect(timeEn(page)).toHaveValue('2:30 PM');
  expect(await page.getByTestId('time-en').evaluate((el) => (el as HTMLElement & { value: string }).value)).toBe('14:30');
});

test('the list opens with Arrow down, moves with the arrows, picks with Enter and keeps the focus in the field', async ({ page }) => {
  await time(page).focus();
  await page.keyboard.press('ArrowDown');
  await expect(time(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(list(page)).toBeVisible();
  await expect(time(page)).toHaveAttribute('aria-activedescendant', 'option-0');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(list(page)).toBeHidden();
  await expect(time(page)).toHaveValue('10:00');
  await expect(time(page)).toBeFocused();
  await expect(page.getByTestId('time-value')).toHaveText('10:00');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(list(page)).toBeHidden();
  await expect(time(page)).toHaveValue('10:00');
});

test('the closest proposed time is highlighted, and a time outside the list stays accepted', async ({ page }) => {
  await time(page).fill('14:10');
  await page.keyboard.press('ArrowDown');
  await expect(time(page)).toHaveAttribute('aria-activedescendant', /^option-\d+$/);
  const active = await time(page).getAttribute('aria-activedescendant');
  await expect(page.getByTestId('time').locator(`#${active}`)).toHaveText('14:00');
  await page.keyboard.press('Escape');
  await time(page).press('Tab');
  await expect(time(page)).toHaveValue('14:10');
  await expect(time(page)).not.toHaveAttribute('aria-invalid', 'true');
});

test('only times within the bounds are proposed; outside or impossible times block the form with a message', async ({ page }) => {
  await time(page).focus();
  await page.keyboard.press('ArrowDown');
  const options = list(page).getByRole('option');
  await expect(options.first()).toHaveText('09:00');
  await expect(options.last()).toHaveText('19:00');
  await page.keyboard.press('Escape');
  await time(page).fill('20:00');
  await time(page).press('Tab');
  await expect(time(page)).toHaveAccessibleDescription(/Choisissez une heure entre 09:00 et 19:00\./);
  await submit(page);
  await expect(time(page)).toBeFocused();
  await expect(page.getByTestId('sent')).toBeEmpty();
  await time(page).fill('25:10');
  await time(page).press('Tab');
  await expect(time(page)).toHaveAccessibleDescription(/Saisissez une heure valide au format HH:MM\./);
});
