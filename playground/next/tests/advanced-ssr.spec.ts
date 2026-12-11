import { expect, test } from './fixtures';

test.use({ javaScriptEnabled: false });

test.beforeEach(async ({ page }) => {
  await page.goto('/avances/serveur');
});

test('carousel: the first slide is visible before scripts, the others out of view (US1-8)', async ({ page }) => {
  const first = page.getByText('Première diapositive');
  const second = page.getByText('Deuxième diapositive');
  await expect(first).toBeVisible();
  const carousel = (await page.getByTestId('carousel-server').boundingBox())!;
  expect((await second.boundingBox())!.x).toBeGreaterThanOrEqual(carousel.x + carousel.width - 1);
});

test('panels: the given sizes are laid out before scripts (US2-5)', async ({ page }) => {
  const list = (await page.getByTestId('panels-server').locator('cr-panel[label="Liste"]').boundingBox())!;
  const detail = (await page.getByTestId('panels-server').locator('cr-panel[label="Détail"]').boundingBox())!;
  expect(list.width / (list.width + detail.width)).toBeCloseTo(0.3, 2);
});

test('rich text: the cleaned content is in the server HTML, without image or script (US4-6)', async ({ page }) => {
  const editor = page.getByTestId('rich-server');
  await expect(editor.getByText('Titre')).toBeVisible();
  await expect(editor.getByText('Texte')).toBeVisible();
  // La valeur brute peut rester dans l'attribut value, sans effet : ce sont les éléments qui comptent.
  await expect(editor.locator('img, script')).toHaveCount(0);
});
