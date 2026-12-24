import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from './fixtures';

/** SC-005 : chaque collage du corpus, donné comme valeur à l'éditeur, ressort réduit aux formats permis. */
const paste = (name: string) => readFileSync(resolve(__dirname, 'paste', `${name}.html`), 'utf8');

const clean = (page: Page, html: string) =>
  page.getByTestId('rich-clean').evaluate((el: HTMLElement & { value: string }, value) => ((el.value = value), el.value), html);

/** Chaque balise de la sortie, avec ses attributs. */
const tags = (html: string) => [...html.matchAll(/<\/?([a-zA-Z0-9]+)([^>]*)>/g)].map(([, name, attributes]) => [name, attributes.trim()]);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => ((window as unknown as { hacked?: number }).hacked = undefined));
  await page.goto('/avances');
});

for (const name of ['word', 'google-docs', 'web', 'attacks']) {
  test(`${name}: only p, br, strong, em, ul, ol, li and a with href remain`, async ({ page }) => {
    const out = await clean(page, paste(name));
    for (const [tag, attributes] of tags(out)) {
      expect(['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'a'], out).toContain(tag);
      if (tag === 'a' && attributes) expect(attributes, out).toMatch(/^href="(https?:|mailto:|tel:|\/|#|\.)[^"]*"$/);
      else expect(attributes, out).toBe('');
    }
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => (window as unknown as { hacked?: number }).hacked)).toBeUndefined();
    await expect(page.getByTestId('rich-clean').locator('[part~="control"]').locator('img, svg, script, iframe, style')).toHaveCount(0);
  });
}

test('the text of headings, cells and lists is kept, not that of scripts and styles', async ({ page }) => {
  const word = await clean(page, paste('word'));
  for (const text of ['Tasse en grès', 'Poids', '320 g', 'Contenance : 30 cl', 'Voir la tasse']) expect(word).toContain(text);
  for (const text of ['MsoNormal', 'Calibri', 'WordDocument', 'Fiche produit']) expect(word).not.toContain(text);
  expect(word).toContain('<strong>émaillée</strong>');
  expect(word).toContain('<em>pièce unique</em>');
  expect(word).toContain('<a href="https://exemple.fr/tasse">Voir la tasse</a>');
  const docs = await clean(page, paste('google-docs'));
  expect(docs).toContain('<strong>Lavage</strong>');
  expect(docs).toContain('<em> à la main conseillé</em>');
  expect(docs).toMatch(/<ul><li><p>Pas de micro-ondes<\/p><\/li>/);
  expect(docs).not.toMatch(/^<strong>/);
  const web = await clean(page, paste('web'));
  expect(web).toContain('<p>Assiette plate</p>');
  expect(web).toContain('<ol><li>Choisir la couleur</li><li>Valider</li></ol>');
  expect(web).toContain('<a href="/produits/assiette">Fiche complète</a>');
  const attacks = await clean(page, paste('attacks'));
  expect(attacks).toContain('<p>Avant</p>');
  expect(attacks).toContain('<p>Après</p>');
  expect(attacks).toContain('lien script');
  expect(attacks).not.toContain('href');
});

test('bare text becomes a paragraph and the break left at the end of a line goes away, a wanted empty line stays', async ({ page }) => {
  expect(await clean(page, 'Une <b>tasse</b><ul><li>30 cl<br></li></ul>')).toBe('<p>Une <strong>tasse</strong></p><ul><li>30 cl</li></ul>');
  expect(await clean(page, '<p>Tasse<br></p><p><br></p><p>Fin<br><br></p>')).toBe('<p>Tasse</p><p><br></p><p>Fin<br><br></p>');
});
