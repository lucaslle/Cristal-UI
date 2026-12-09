import { expect, type Locator, type Page } from './fixtures';

export const menu = (page: Page, name = 'Actions de la commande') => page.getByRole('menu', { name });
export const action = (page: Page, name: string) => menu(page).getByRole('menuitem', { name, exact: true });

/**
 * Les 7 lignes du tableau des touches de cr-menu, pour un menu contextuel ouvert par open() sur origin (SC-003) :
 * flèches (action indisponible sautée), Début et Fin, lettres, Entrée, Espace, Échap, Tab.
 */
export const checkMenuKeys = async (page: Page, origin: Locator, row: string, open: () => Promise<void>) => {
  await open();
  await expect(action(page, 'Ouvrir')).toBeFocused();
  for (const [key, name] of [['ArrowDown', 'Dupliquer'], ['ArrowDown', 'Supprimer'], ['ArrowUp', 'Dupliquer'], ['End', 'Supprimer'], ['Home', 'Ouvrir'], ['d', 'Dupliquer'], ['s', 'Supprimer']]) {
    // Deux lettres tapées à moins de 500 ms forment une seule recherche (« ds ») : on attend entre les deux.
    if (key === 's') await page.waitForTimeout(600);
    await page.keyboard.press(key);
    await expect(action(page, name)).toBeFocused();
  }
  await page.keyboard.press('Escape');
  await expect(menu(page)).toBeHidden();
  await expect(origin).toBeFocused();
  await open();
  await page.keyboard.press('Tab');
  await expect(menu(page)).toBeHidden();
  await open();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('picked')).toHaveText(`open · ${row}`);
  await expect(origin).toBeFocused();
  await open();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect(page.getByTestId('picked')).toHaveText(`duplicate · ${row}`);
  await expect(menu(page)).toBeHidden();
};
