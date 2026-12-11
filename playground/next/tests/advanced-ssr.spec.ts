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
