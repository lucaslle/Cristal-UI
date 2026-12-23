import AxeBuilder from '@axe-core/playwright';
import { expect, motionDone, test, type Page } from './fixtures';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const FIELDS = ['range', 'time', 'moment'];

/** Les six états des champs, posés par attribut sur la plage et le sélecteur d'heure. */
const states: Record<string, Record<string, string>> = {
  normal: {},
  aide: { hint: 'Les commandes de la période choisie.' },
  erreur: { error: 'Choisissez une période plus courte.' },
  obligatoire: { required: '' },
  'lecture seule': { readonly: '' },
  désactivé: { disabled: '' },
};

const violations = async (page: Page, zone = 'time-form') => {
  const results = await new AxeBuilder({ page }).include(`[data-testid="${zone}"]`).withTags(TAGS).analyze();
  return results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
};

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/temps');
      if (theme === 'dark') await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    });

    for (const [state, attributes] of Object.entries(states)) {
      test(`no axe violation, ${state}`, async ({ page }) => {
        for (const testId of FIELDS) {
          await page.getByTestId(testId).evaluate((el, attributes) => Object.entries(attributes).forEach(([name, value]) => el.setAttribute(name, value)), attributes);
        }
        await page.evaluate(() => new Promise(requestAnimationFrame));
        await motionDone(page);
        expect(await violations(page)).toEqual([]);
        expect(await violations(page, 'appointment-fr')).toEqual([]);
      });
    }

    // Jours indisponibles, deux mois et liste de cr-date-time (spec 019) ; la zone, puis le bouton qui ouvre le panneau.
    for (const [zone, button] of [
      ['delivery-form', 'Changer la date'],
      ['leave', 'Choisir une période'],
      ['appointment-fr', 'Choisir une date'],
      ['appointment-fr', 'Choisir une heure'],
    ]) {
      test(`no axe violation, ${zone} with « ${button} » open`, async ({ page }) => {
        await page.getByTestId(zone).getByRole('button', { name: button }).first().click();
        await expect(page.getByTestId(zone).locator('.popup:popover-open').first()).toBeVisible();
        await motionDone(page);
        expect(await violations(page, zone)).toEqual([]);
      });
    }

    test('no axe violation, calendar open with its shortcuts', async ({ page }) => {
      await page.getByTestId('range').getByRole('button', { name: 'Choisir une période' }).click();
      await expect(page.getByRole('dialog', { name: 'Choisir une période' })).toBeVisible();
      await motionDone(page);
      expect(await violations(page)).toEqual([]);
    });

    test('no axe violation, list of times open', async ({ page }) => {
      await page.getByRole('combobox', { name: 'Heure de retrait' }).press('ArrowDown');
      await expect(page.getByRole('listbox', { name: 'Horaires proposés' })).toBeVisible();
      await motionDone(page);
      expect(await violations(page)).toEqual([]);
    });
  });
}

test('on a 375 px screen, the calendar and its shortcuts fit without horizontal scrolling, with targets of 24 × 24 px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  // Sans l'animation d'ouverture, qui rétrécit le calendrier un instant : on mesure le calendrier posé.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/temps');
  await page.getByTestId('range').getByRole('button', { name: 'Choisir une période' }).click();
  const dialog = page.getByRole('dialog', { name: 'Choisir une période' });
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const small = await dialog.locator('button').evaluateAll((buttons) =>
    buttons.map((button) => button.getBoundingClientRect()).filter((rect) => rect.width > 0 && (rect.width < 24 || rect.height < 24)).length,
  );
  expect(small).toBe(0);
});
