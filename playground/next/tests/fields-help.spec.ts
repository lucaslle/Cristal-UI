import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';
import { a11yState, fields, form, formValid, setAttr, type FieldTag } from './fields';

test.beforeEach(async ({ page }) => {
  await page.goto('/champs');
});

const submit = (page: Page) => form(page).evaluate((el) => (el as HTMLFormElement).requestSubmit());

const requiredMessage = async (page: Page, tag: FieldTag, lang: string) => {
  await page.evaluate((lang) => (document.documentElement.lang = lang), lang);
  await setAttr(page, tag, 'required', '');
  expect(await formValid(page)).toBe(false);
  await submit(page);
  await expect.poll(async () => (await a11yState(page, tag)).error).not.toBe('');
  return (await a11yState(page, tag)).error;
};

for (const { tag, canBeEmpty } of fields) {
  test.describe(tag, () => {
    test('the hint is shown and linked to the field', async ({ page }) => {
      await setAttr(page, tag, 'hint', 'Aide de test');
      await expect.poll(async () => (await a11yState(page, tag)).describedBy).toContain('Aide de test');
    });

    test('an error set by code makes the field invalid, linked and announced, then valid again once removed', async ({ page }) => {
      await setAttr(page, tag, 'error', 'Refusé par le serveur');
      await expect.poll(async () => (await a11yState(page, tag)).invalid).toBe(true);
      expect((await a11yState(page, tag)).describedBy).toContain('Refusé par le serveur');
      expect(await formValid(page)).toBe(false);
      await setAttr(page, tag, 'error', null);
      await expect.poll(async () => (await a11yState(page, tag)).invalid).toBe(false);
      expect(await formValid(page)).toBe(true);
    });

    test('with a hint and an error, the error is described first', async ({ page }) => {
      await setAttr(page, tag, 'hint', 'Aide de test');
      await setAttr(page, tag, 'error', 'Refusé par le serveur');
      await expect.poll(async () => (await a11yState(page, tag)).describedBy).toContain('Aide de test');
      const described = (await a11yState(page, tag)).describedBy;
      expect(described.indexOf('Refusé par le serveur')).toBeLessThan(described.indexOf('Aide de test'));
    });

    test('required shows a mark next to the label and is announced', async ({ page }) => {
      await setAttr(page, tag, 'required', '');
      await expect.poll(() => a11yState(page, tag)).toMatchObject({ requiredMark: true, requiredAnnounced: true });
    });

    if (canBeEmpty) {
      test('required and empty blocks the submit, with a message in the page language', async ({ page }) => {
        const french = await requiredMessage(page, tag, 'fr');
        await page.reload();
        const english = await requiredMessage(page, tag, 'en');
        expect(english).not.toBe(french);
      });
    }
  });
}

test('no axe violation with a hint, an error and required on every field', async ({ page }) => {
  for (const { tag } of fields) {
    await setAttr(page, tag, 'hint', 'Aide de test');
    await setAttr(page, tag, 'error', 'Refusé par le serveur');
    await setAttr(page, tag, 'required', '');
  }
  const results = await new AxeBuilder({ page }).include('[data-testid="fields-form"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
});
