import { expect, test, type Page } from './fixtures';

/**
 * Spec 010, US2 et SC-003 : en droite à gauche, la flèche gauche va vers la suite (data-model.md, tableau des touches).
 * Le graphique, le tiroir déplaçable et la grille restent physiques : la flèche gauche va à gauche de l'écran.
 */
test.use({ timezoneId: 'Europe/Paris' });

const rtl = async (page: Page, url = '/') => {
  await page.goto(url);
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
};

test('segmented control: the left arrow selects the next option', async ({ page }) => {
  await rtl(page);
  const group = page.getByRole('radiogroup', { name: 'Période', exact: true });
  await group.getByRole('radio', { name: 'Semaine' }).click();
  await page.keyboard.press('ArrowLeft');
  await expect(group.getByRole('radio', { name: 'Mois' })).toBeChecked();
});

test('radio buttons: the left arrow selects the next option', async ({ page }) => {
  await rtl(page);
  const group = page.getByRole('radiogroup', { name: 'Mode de livraison' });
  await group.getByRole('radio', { name: 'Standard, 3 à 5 jours' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(group.getByRole('radio', { name: 'Express, 24 h' })).toBeChecked();
});

test('rating: the left arrow raises the rating', async ({ page }) => {
  await rtl(page);
  const group = page.getByRole('radiogroup', { name: 'Note du produit' });
  await group.getByRole('radio', { name: '3 étoiles sur 5', exact: true }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(group.getByRole('radio', { name: '4 étoiles sur 5', exact: true })).toBeChecked();
});

test('calendar: the left arrow goes to the next day, up and down keep the week', async ({ page }) => {
  await rtl(page);
  await page.locator('cr-date-picker[name="delivery"]').getByRole('button', { name: /date/ }).click();
  const day = (name: string) => page.getByRole('dialog', { name: 'Choisir une date' }).getByRole('button', { name, exact: true });
  await expect(day('vendredi 14 mars 2025')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(day('samedi 15 mars 2025')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(day('samedi 22 mars 2025')).toBeFocused();
});

test('accordion: the left arrow goes to the next header', async ({ page }) => {
  await rtl(page);
  await page.getByRole('button', { name: 'Côte' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', { name: 'Prairie' })).toBeFocused();
});

test('table headers: Alt and the left arrow move a column later, Shift and the left arrow widen it', async ({ page }) => {
  await rtl(page);
  const table = page.locator('cr-table[label="Commandes de la semaine"]');
  const header = (name: string) => table.getByRole('columnheader', { name: new RegExp(`^${name}`) });
  const order = () => table.locator('th .text').allTextContents();
  await header('Canal').click();
  const before = await order();
  const width = await header('Canal').evaluate((th) => (th as HTMLElement).offsetWidth);
  await page.keyboard.press('Shift+ArrowLeft');
  await expect.poll(() => header('Canal').evaluate((th) => (th as HTMLElement).offsetWidth)).toBe(width + 16);
  await page.keyboard.press('Alt+ArrowLeft');
  await expect.poll(async () => (await order()).indexOf('Canal')).toBe(before.indexOf('Canal') + 1);
});

test('toolbar: the left arrow goes to the next control', async ({ page }) => {
  await rtl(page, '/outils');
  await page.getByTestId('toolbar').getByRole('button', { name: 'Gras', exact: true }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('toolbar').getByRole('button', { name: 'Italique', exact: true })).toBeFocused();
});

test('tree: the left arrow opens a branch, the right arrow closes it', async ({ page }) => {
  await rtl(page, '/donnees');
  const maison = page.getByTestId('tree').getByRole('treeitem', { name: 'Maison', exact: true });
  await maison.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(maison).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(maison).toHaveAttribute('aria-expanded', 'false');
});

test('text field: the left arrow accepts the suggestion', async ({ page }) => {
  await rtl(page);
  const email = page.locator('form', { has: page.getByLabel('Code reçu par SMS') }).getByLabel('Adresse de contact');
  await email.pressSequentially('mia@mail.co');
  await email.press('ArrowLeft');
  await expect(email).toHaveValue('mia@mail.com');
});

test('chart: the right arrow still goes forward in time', async ({ page }) => {
  await rtl(page);
  const chart = page.locator('cr-chart[label="Ventes et retours"]');
  await chart.getByRole('group', { name: 'Ventes et retours' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(chart.locator('[role="status"]')).toHaveText(/^Janv\. :/);
});

test('floating drawer and grid: the left arrow moves toward the left of the screen', async ({ page }) => {
  await rtl(page);
  await page.locator('cr-grid-layout').scrollIntoViewIfNeeded();
  const revenus = page.locator('cr-grid-item#revenus');
  const x = (await revenus.boundingBox())!.x;
  await page.locator('cr-grid-layout').getByRole('button', { name: 'Déplacer Revenus' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => revenus.evaluate((el) => (el as HTMLElement).style.gridColumn)).toBe('2 / span 4');
  await expect.poll(async () => (await revenus.boundingBox())!.x).toBeLessThan(x);

  await page.getByRole('button', { name: 'Note rapide' }).click();
  const note = page.getByRole('dialog', { name: 'Note' });
  await expect(note).toBeVisible();
  await page.waitForTimeout(800);
  const start = (await note.boundingBox())!.x;
  await note.getByRole('button', { name: 'Déplacer le panneau' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(async () => (await note.boundingBox())!.x).toBeLessThan(start);
});

test('native slider: the left arrow raises the value', async ({ page }) => {
  await rtl(page);
  await page.getByRole('slider', { name: 'Volume' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('slider-value')).toHaveText('45');
});

test('a direction changed while the page is open applies from the next key', async ({ page }) => {
  await page.goto('/');
  const group = page.getByRole('radiogroup', { name: 'Période', exact: true });
  await group.getByRole('radio', { name: 'Jour' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio', { name: 'Semaine' })).toBeChecked();
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  await page.keyboard.press('ArrowLeft');
  await expect(group.getByRole('radio', { name: 'Mois' })).toBeChecked();
});
