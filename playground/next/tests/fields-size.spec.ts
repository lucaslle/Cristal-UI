import { expect, test, type Page } from './fixtures';
import { boxSize, fields, form, setAttr } from './fields';

// La zone de texte anime sa hauteur : sans animation, on mesure la hauteur finale.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/champs');
});

const height = async (page: Page, tag: (typeof fields)[number]['tag'], box: string) => (await boxSize(page, tag, box))[1];
const buttonHeight = (page: Page, size: string) =>
  page.evaluate(async (size) => {
    const button = document.createElement('cr-button');
    button.setAttribute('size', size);
    button.textContent = 'Test';
    document.body.append(button);
    await customElements.whenDefined('cr-button');
    await new Promise(requestAnimationFrame);
    const value = Math.round(button.shadowRoot!.querySelector('button')!.getBoundingClientRect().height);
    button.remove();
    return value;
  }, size);

const aligned = fields.filter((item) => item.aligned);
const scaling = fields.filter((item) => !item.aligned);

test('without size, text fields keep their current height: 40 px, and 50 px for the search bar', async ({ page }) => {
  for (const { tag, box } of aligned) expect(await height(page, tag, box), tag).toBe(tag === 'cr-search' ? 50 : 40);
});

for (const size of ['s', 'm', 'l']) {
  test(`size ${size}: text fields have the height of a button of the same size`, async ({ page }) => {
    const expected = await buttonHeight(page, size);
    for (const { tag, box } of aligned) {
      await setAttr(page, tag, 'size', size);
      expect(await height(page, tag, box), tag).toBe(expected);
    }
  });
}

test('every other field grows from s to m to l', async ({ page }) => {
  for (const { tag, box } of scaling) {
    const heights = [];
    for (const size of ['s', 'm', 'l']) {
      await setAttr(page, tag, 'size', size);
      heights.push(await height(page, tag, box));
    }
    expect(heights[0], tag).toBeLessThan(heights[1]);
    expect(heights[1], tag).toBeLessThan(heights[2]);
  }
});

test('--cr-field-height on the form sizes every field without size, and a size on a field wins', async ({ page }) => {
  const small = await buttonHeight(page, 's');
  const large = await buttonHeight(page, 'l');
  await form(page).evaluate((el) => el.style.setProperty('--cr-field-height', 'var(--cr-control-s)'));
  await setAttr(page, 'cr-select', 'size', 'l');
  for (const { tag, box } of aligned) expect(await height(page, tag, box), tag).toBe(tag === 'cr-select' ? large : small);
});

test('an unknown size falls back to the default height', async ({ page }) => {
  for (const { tag, box } of fields) {
    const before = await boxSize(page, tag, box);
    await setAttr(page, tag, 'size', 'xl');
    expect(await boxSize(page, tag, box), tag).toEqual(before);
  }
});

test('in size s, the click target of choice fields stays at least 24 × 24 px', async ({ page }) => {
  const targets = [
    ['cr-checkbox', '.row'],
    ['cr-switch', '.row'],
    ['cr-radio-group', '.option'],
    ['cr-rating', '.star'],
    ['cr-segmented', '.segment'],
  ] as const;
  for (const [tag, target] of targets) {
    await setAttr(page, tag, 'size', 's');
    const [width, h] = await boxSize(page, tag, target);
    expect(Math.min(width, h), tag).toBeGreaterThanOrEqual(24);
  }
});
