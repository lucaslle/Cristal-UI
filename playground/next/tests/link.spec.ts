import { expect, test, type Locator } from './fixtures';

const anchor = (link: Locator) => link.locator('a');
const style = (target: Locator, name: string) => target.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), name);

test.beforeEach(async ({ page }) => {
  await page.goto('/texte');
});

test('a link in a sentence keeps the size of the text and is underlined', async ({ page }) => {
  const link = page.getByTestId('link-internal');
  await expect(link.getByRole('link', { name: 'les champs temporels' })).toBeVisible();
  const paragraph = page.getByTestId('links-paragraph');
  for (const name of ['font-size', 'line-height', 'font-family']) expect(await style(anchor(link), name)).toBe(await style(paragraph, name));
  expect(await style(anchor(link), 'text-decoration-line')).toBe('underline');
  const thickness = await style(anchor(link), 'text-decoration-thickness');
  await link.hover();
  await expect.poll(() => style(anchor(link), 'text-decoration-thickness')).not.toBe(thickness);
});

test('an external link says it opens a new tab, in the language of the page', async ({ page, context }) => {
  const link = page.getByTestId('link-external');
  await expect(link.getByRole('link')).toHaveAccessibleName("la documentation externe (s'ouvre dans un nouvel onglet)");
  await expect(page.getByTestId('link-external-en').getByRole('link')).toHaveAccessibleName('the external guide (opens in a new tab)');
  await expect(anchor(link)).toHaveAttribute('target', '_blank');
  await expect(anchor(link)).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(link.locator('[part="icon"]')).toHaveAttribute('aria-hidden', 'true');
  await context.route('https://example.com/', (route) => route.fulfill({ body: 'externe' }));
  const opened = context.waitForEvent('page');
  await link.click();
  await expect((await opened).locator('body')).toHaveText('externe');
});

test('target _blank alone is announced and marked the same way', async ({ page }) => {
  const link = page.getByTestId('link-blank');
  await expect(link.getByRole('link')).toHaveAccessibleName("Champs dans un autre onglet (s'ouvre dans un nouvel onglet)");
  await expect(link.locator('[part="icon"]')).toBeVisible();
});

test('the icon stays on the line of the last word', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const link = page.getByTestId('link-wrapped');
  const { lines, icon, word } = await link.evaluate((host) => {
    const text = [...host.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).at(-1)!;
    const content = text.textContent!.trimEnd();
    const range = document.createRange();
    range.setStart(text, content.lastIndexOf(' ') + 1);
    range.setEnd(text, content.length);
    const box = (rect: DOMRect) => ({ top: rect.top, bottom: rect.bottom });
    return {
      lines: host.shadowRoot!.querySelector('a')!.getClientRects().length,
      icon: box(host.shadowRoot!.querySelector('[part="icon"]')!.getBoundingClientRect()),
      word: box(range.getBoundingClientRect()),
    };
  });
  expect(lines).toBeGreaterThan(1);
  expect(icon.top).toBeGreaterThanOrEqual(word.top - 2);
  expect(icon.bottom).toBeLessThanOrEqual(word.bottom + 2);
});

test('a wrapped link shows its focus on every line', async ({ page }) => {
  await page.getByTestId('link-empty').focus();
  await page.keyboard.press('Tab');
  const link = anchor(page.getByTestId('link-wrapped'));
  await expect(link).toBeFocused();
  expect(await style(link, 'outline-style')).not.toBe('none');
  expect(await link.evaluate((el) => getComputedStyle(el).boxDecorationBreak ?? getComputedStyle(el).getPropertyValue('-webkit-box-decoration-break'))).toBe('clone');
});

test('without href, it is no link and stays out of the tab order', async ({ page }) => {
  const link = page.getByTestId('link-no-href');
  await expect(link).toHaveText('Lien sans adresse');
  await expect(link.getByRole('link')).toHaveCount(0);
  await page.getByTestId('link-blank').focus();
  await page.keyboard.press('Tab');
  await expect(anchor(page.getByTestId('link-empty'))).toBeFocused();
});

test('a link with neither text nor label warns in the console', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  await page.goto('/texte');
  expect(warnings.some((text) => text.includes('cr-link'))).toBe(true);
});

test('Ctrl+click on an internal link opens it in a new page', async ({ page, context }) => {
  const opened = context.waitForEvent('page');
  await page.getByTestId('link-internal').click({ modifiers: ['ControlOrMeta'] });
  await (await opened).waitForURL(/\/temps$/);
  await expect(page).toHaveURL(/\/texte$/);
});
