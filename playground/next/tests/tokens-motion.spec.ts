import { expect, test, type Page } from './fixtures';

/** Des transitions standard qui suivent les tokens de durée (survol, ouverture, changement d'état). */
const transitions: [tag: string, selector: string][] = [
  ['cr-select', '.chevron'],
  ['cr-menu', '.chevron'],
  ['cr-search', '.bar'],
  ['cr-file-upload', '.zone'],
  ['cr-segmented', '.segment'],
];

const durations = (page: Page) =>
  page.evaluate(
    (transitions) =>
      transitions.map(([tag, selector]) => {
        const element = document.querySelector(`[data-testid="plain"] ${tag}`)!.shadowRoot!.querySelector(selector)!;
        return `${tag} ${selector} = ${getComputedStyle(element).transitionDuration}`;
      }),
    transitions,
  );

const doubled = (line: string) => {
  const [where, value] = line.split(' = ');
  return `${where} = ${value.replace(/(\d*\.?\d+)s/g, (_, seconds: string) => `${Number((Number(seconds) * 2).toFixed(3))}s`)}`;
};

const doubleTokens = (page: Page) =>
  page.addStyleTag({ content: ':root { --cr-duration-fast: 0.3s; --cr-duration-medium: 0.4s; --cr-duration-slow: 0.6s; }' });

test('doubling the duration tokens doubles the standard transitions', async ({ page }) => {
  await page.goto('/tokens');
  const before = await durations(page);
  expect(before.every((line) => !line.endsWith('= 0s')), before.join('\n')).toBe(true);
  await doubleTokens(page);
  expect(await durations(page)).toEqual(before.map(doubled));
});

test('with reduced motion, the duration tokens bring back no movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/tokens');
  const still = (await durations(page)).filter((line) => line.endsWith('= 0s'));
  await doubleTokens(page);
  const after = await durations(page);
  expect(still.filter((line) => !after.includes(line))).toEqual([]);
});
