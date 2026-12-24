import { expect, test, type Locator } from './fixtures';

const inner = (host: Locator, part: string) => host.locator(`[part="${part}"]`);
const style = (target: Locator, name: string) => target.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), name);

test.beforeEach(async ({ page }) => {
  await page.goto('/texte');
});

test('headings keep their level whatever their size', async ({ page }) => {
  const section = page.getByTestId('headings');
  await expect(section.getByRole('heading', { level: 1, name: 'Texte et structure' })).toBeVisible();
  await expect(section.getByRole('heading', { level: 2, name: 'Titre de niveau 2 en taille 5' })).toBeVisible();
  await expect(section.getByRole('heading', { level: 3, name: 'Titre de niveau 3', exact: true })).toBeVisible();
  await expect(section.getByRole('heading', { level: 2, name: 'Niveau inconnu' })).toBeVisible();
  expect(await style(inner(page.getByTestId('heading-2-size-5'), 'heading'), 'font-size')).toBe('16px');
  expect(await style(inner(page.getByTestId('heading-3'), 'heading'), 'font-size')).toBe('20px');
  expect(await style(inner(page.getByTestId('heading-3-size-1'), 'heading'), 'font-size')).toBe('32px');
});

test('a paragraph has the font, size and line height of the theme', async ({ page }) => {
  const text = inner(page.getByTestId('text'), 'text');
  expect(await style(text, 'font-size')).toBe('14px');
  expect(await style(text, 'line-height')).toBe('21px');
  // Les guillemets autour d'une police sont gardés ou retirés selon le navigateur.
  const unquoted = (family: string) => family.replaceAll('"', '');
  const themeFont = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--cr-font-family').trim());
  expect(unquoted(await style(text, 'font-family'))).toBe(unquoted(themeFont));
  const muted = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--cr-color-text-muted)';
    document.body.append(probe);
    return getComputedStyle(probe).color;
  });
  expect(await style(inner(page.getByTestId('text-muted'), 'text'), 'color')).toBe(muted);
});

test('a long paragraph stays inside a narrow column, its text in the light DOM', async ({ page }) => {
  const column = page.getByTestId('text-narrow');
  expect(await column.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await page.getByTestId('text').evaluate((el) => el.textContent)).toContain('Un paragraphe à la taille');
});
