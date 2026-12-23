import { expect, motionDone, test, type Page } from './fixtures';

// Le 20 mars 2027 : les deux mois affichés sont mars et avril.
test.use({ timezoneId: 'Europe/Paris', viewport: { width: 1000, height: 800 } });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-20T12:00:00Z'));
  await page.goto('/temps');
});

const calendar = (page: Page) => page.getByRole('dialog');
const months = (page: Page) => calendar(page).getByRole('grid');
const day = (page: Page, name: string) => calendar(page).getByRole('button', { name: new RegExp(`^${name}`) });
const field = (page: Page, id = 'months-range') => page.getByTestId(id);
const openCalendar = async (page: Page, id?: string) => {
  await field(page, id).locator('.toggle').first().click();
  await expect(calendar(page)).toBeVisible();
  await motionDone(page);
};
const shows = async (page: Page, ...names: string[]) => {
  await expect(months(page)).toHaveCount(names.length);
  for (const [index, name] of names.entries()) await expect(months(page).nth(index)).toHaveAccessibleName(name);
};
/** Le calendrier et la page tiennent dans l'écran, sans défilement horizontal. */
const fits = (page: Page) =>
  calendar(page).evaluate((panel) => {
    const { left, right } = panel.getBoundingClientRect();
    return left >= 0 && right <= innerWidth && panel.scrollWidth <= panel.clientWidth && document.documentElement.scrollWidth <= innerWidth;
  });

for (const id of ['months-range', 'months-picker', 'months-time']) {
  test(`${id}: two named months, one pair of buttons, one tab stop, and the days follow each other`, async ({ page }) => {
    await openCalendar(page, id);
    await shows(page, 'mars 2027', 'avril 2027');
    await expect(calendar(page).locator('.nav')).toHaveCount(2);
    await expect(calendar(page).locator('.day[tabindex="0"]')).toHaveCount(1);
    await expect(calendar(page).locator('.day')).toHaveCount(61);
    expect(await fits(page)).toBe(true);
    await page.keyboard.press('ArrowDown');
    await expect(day(page, 'samedi 27 mars')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(day(page, 'samedi 3 avril')).toBeFocused();
    await shows(page, 'mars 2027', 'avril 2027');
    await page.keyboard.press('PageDown');
    await expect(day(page, 'lundi 3 mai')).toBeFocused();
    await shows(page, 'avril 2027', 'mai 2027');
    // Tab suit l'ordre visible : le jour est dans le second mois, avant « Mois suivant ».
    await page.keyboard.press('Shift+Tab');
    await expect(calendar(page).getByRole('button', { name: 'Mois suivant' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(calendar(page).getByRole('button', { name: 'Mois précédent' })).toBeFocused();
    await page.keyboard.press('Enter');
    await shows(page, 'mars 2027', 'avril 2027');
  });
}

test('a period across two months takes two clicks, marked in both', async ({ page }) => {
  await openCalendar(page);
  await day(page, 'samedi 20 mars').click();
  await day(page, 'samedi 10 avril').click();
  await expect(calendar(page)).toBeHidden();
  await expect(field(page).locator('input').first()).toHaveValue('20/03/2027');
  await expect(field(page).locator('input').last()).toHaveValue('10/04/2027');
  await openCalendar(page);
  await expect(months(page).first().locator('[aria-selected="true"]')).toHaveCount(12);
  await expect(months(page).last().locator('[aria-selected="true"]')).toHaveCount(10);
});

test('the arrows cross the months without moving them, then bring the next one', async ({ page }) => {
  await field(page).evaluate((el) => el.setAttribute('start', '2027-03-31'));
  await openCalendar(page);
  await page.keyboard.press('ArrowRight');
  await expect(day(page, 'jeudi 1 avril')).toBeFocused();
  await shows(page, 'mars 2027', 'avril 2027');
  for (let week = 0; week < 5; week++) await page.keyboard.press('ArrowDown');
  await expect(day(page, 'jeudi 6 mai')).toBeFocused();
  await shows(page, 'avril 2027', 'mai 2027');
});

test('the bounds cross out the days of both months and stop the buttons', async ({ page }) => {
  await field(page).evaluate((el) => (el.setAttribute('min', '2027-03-10'), el.setAttribute('max', '2027-04-15')));
  await openCalendar(page);
  await expect(calendar(page).locator('.day:disabled')).toHaveCount(9 + 15);
  await expect(calendar(page).getByRole('button', { name: 'Mois précédent' })).toHaveAttribute('aria-disabled', 'true');
  await expect(calendar(page).getByRole('button', { name: 'Mois suivant' })).toHaveAttribute('aria-disabled', 'true');
});

test('the open calendar follows the width of the screen and keeps the focused day', async ({ page }) => {
  await openCalendar(page);
  await page.keyboard.press('PageDown');
  await expect(day(page, 'mardi 20 avril')).toBeFocused();
  await page.setViewportSize({ width: 659, height: 800 });
  await shows(page, 'avril 2027');
  await expect(day(page, 'mardi 20 avril')).toBeFocused();
  expect(await fits(page)).toBe(true);
  await page.setViewportSize({ width: 660, height: 800 });
  await shows(page, 'avril 2027', 'mai 2027');
  await expect(day(page, 'mardi 20 avril')).toBeFocused();
  expect(await fits(page)).toBe(true);
});

test('with shortcuts, everything fits from 320 px to a wide screen', async ({ page }) => {
  for (const [width, count] of [[320, 1], [660, 2], [790, 2], [1000, 2]] as const) {
    await page.setViewportSize({ width, height: 900 });
    for (const id of ['months-range', 'months-presets']) {
      await openCalendar(page, id);
      await expect(months(page)).toHaveCount(count);
      expect(await fits(page), `${id} à ${width} px`).toBe(true);
      await page.keyboard.press('Escape');
      await expect(calendar(page)).toBeHidden();
    }
  }
});

test('in a right-to-left page, the first month is on the right and the arrows follow the reading direction', async ({ page }) => {
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  await openCalendar(page);
  const [first, second] = [await months(page).first().boundingBox(), await months(page).last().boundingBox()];
  expect(first!.x).toBeGreaterThan(second!.x);
  await page.keyboard.press('ArrowLeft');
  await expect(day(page, 'dimanche 21 mars')).toBeFocused();
});
