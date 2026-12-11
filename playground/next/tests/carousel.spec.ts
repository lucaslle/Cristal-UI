import { expect, test, type Locator } from './fixtures';

const shown = (carousel: Locator) => carousel.locator('cr-carousel-item:not([inert])');

test.beforeEach(async ({ page }) => {
  await page.goto('/avances');
});

test('the first slide shows, named with its title and position, and nothing moves (US1-1)', async ({ page }) => {
  const carousel = page.getByTestId('carousel');
  await expect(carousel).toHaveAttribute('role', 'region');
  await expect(carousel).toHaveAttribute('aria-roledescription', 'carrousel');
  await expect(shown(carousel)).toHaveCount(1);
  await expect(shown(carousel)).toHaveAttribute('aria-label', 'Face, 1 sur 5');
  await expect(shown(carousel)).toHaveAttribute('role', 'group');
  await expect(shown(carousel)).toHaveAttribute('aria-roledescription', 'diapositive');
  await expect(carousel.getByRole('button', { name: 'Diapositive précédente' })).toBeDisabled();
});

test('next shows the following slide and announces it; next is disabled on the last (US1-2)', async ({ page }) => {
  const carousel = page.getByTestId('carousel');
  await carousel.getByRole('button', { name: 'Diapositive suivante' }).click();
  await expect(shown(carousel)).toHaveAttribute('aria-label', 'Dos, 2 sur 5');
  await expect(page.getByTestId('carousel-index')).toHaveText('1');
  await expect(carousel.locator('[aria-live="polite"]')).toHaveText('Dos, 2 sur 5');
  for (let i = 0; i < 3; i++) await carousel.getByRole('button', { name: 'Diapositive suivante' }).click();
  await expect(carousel.getByRole('button', { name: 'Diapositive suivante' })).toBeDisabled();
});

test('an indicator shows its slide, marked current by more than color (US1-3)', async ({ page }) => {
  const carousel = page.getByTestId('carousel');
  const third = carousel.getByRole('button', { name: 'Diapositive 3' });
  await third.click();
  await expect(shown(carousel)).toHaveAttribute('aria-label', 'Côté, 3 sur 5');
  await expect(third).toHaveAttribute('aria-current', 'true');
  await carousel.getByRole('button', { name: 'Diapositive 4' }).press('Enter');
  await expect(shown(carousel)).toHaveAttribute('aria-label', 'Détail, 4 sur 5');
  const width = (name: string) => carousel.getByRole('button', { name }).evaluate((el) => parseFloat(getComputedStyle(el, '::before').width));
  await expect.poll(() => width('Diapositive 4')).toBe(20);
  await expect.poll(() => width('Diapositive 1')).toBe(8);
});

test('only the links of the visible slide can take focus (FR-011)', async ({ page }) => {
  const link = page.getByTestId('carousel-link');
  await link.focus();
  await expect(link).not.toBeFocused();
  await page.getByTestId('carousel').getByRole('button', { name: 'Diapositive 2' }).click();
  await link.focus();
  await expect(link).toBeFocused();
});

// Le glissement au toucher est le défilement natif du navigateur ; on vérifie que sa fin, une diapositive plus loin, est suivie.
test('a sideways scroll that ends on the neighbour shows it, like a swipe (US1-4)', async ({ page }) => {
  const carousel = page.getByTestId('carousel');
  await carousel.locator('[part="viewport"]').evaluate((el) => el.scrollTo({ left: el.clientWidth }));
  await expect(shown(carousel)).toHaveAttribute('aria-label', 'Dos, 2 sur 5');
  await expect(page.getByTestId('carousel-index')).toHaveText('1');
});

test('index set by code shows the slide without crChange', async ({ page }) => {
  await page.getByTestId('carousel-set').click();
  await expect(shown(page.getByTestId('carousel'))).toHaveAttribute('aria-label', 'Détail, 4 sur 5');
  await expect(page.getByTestId('carousel-index')).toHaveText('');
});

test('a single slide has neither buttons nor indicators', async ({ page }) => {
  await expect(page.getByTestId('carousel-single').getByRole('button')).toHaveCount(0);
});

test('slides of different heights do not change the carousel height', async ({ page }) => {
  const carousel = page.getByTestId('carousel-heights');
  const before = (await carousel.boundingBox())!.height;
  await carousel.getByRole('button', { name: 'Diapositive suivante' }).click();
  await expect(shown(carousel)).toHaveAttribute('aria-label', '2 sur 3');
  expect((await carousel.boundingBox())!.height).toBe(before);
});

test('texts follow the page language', async ({ page }) => {
  const carousel = page.getByTestId('carousel-en');
  await expect(shown(carousel)).toHaveAttribute('aria-label', 'Free delivery, 1 of 3');
  await expect(carousel.getByRole('button', { name: 'Stop the slide show' })).toBeVisible();
});

test('right to left: next shows the slide on the left, chevrons flipped', async ({ page }) => {
  const carousel = page.getByTestId('carousel-rtl');
  const next = carousel.getByRole('button', { name: 'Diapositive suivante' });
  await expect(next.locator('svg')).toHaveCSS('scale', '-1 1');
  await next.click();
  await expect(shown(carousel)).toHaveAttribute('aria-label', 'ب, 2 sur 3');
  await expect.poll(() => carousel.locator('[part="viewport"]').evaluate((el) => el.scrollLeft)).toBeLessThan(0);
});

test('the arrow keys on the focused slides move to the neighbour', async ({ page }) => {
  const carousel = page.getByTestId('carousel');
  await carousel.locator('[part="viewport"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(shown(carousel)).toHaveAttribute('aria-label', 'Dos, 2 sur 5');
});
