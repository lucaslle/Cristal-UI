import type { TableDensity } from './table-layout';

const known = (value: unknown): value is TableDensity => value === 'compact' || value === 'normal' || value === 'comfortable';

/** La densité du tableau (propriété ou choix mémorisé), sinon celle de son conteneur (classe cr-density-*), sinon normal. */
export const effectiveDensity = (own: TableDensity | undefined, container: string | undefined): TableDensity =>
  own ?? (known(container) ? container : 'normal');

/**
 * Le choix mémorisé, s'il y en a un. Avant la densité par conteneur, « normal » était enregistré avec toute disposition,
 * sans choix de la personne : sans la marque densityChosen, il ne compte pas.
 */
export const savedChoice = (saved?: { density?: string; densityChosen?: boolean }): TableDensity | undefined =>
  known(saved?.density) && (saved.densityChosen || saved.density !== 'normal') ? saved.density : undefined;

/** La densité posée par le conteneur le plus proche (--cr-density, classes de la feuille de tokens). */
export const containerDensity = (el: Element) => getComputedStyle(el).getPropertyValue('--cr-density').trim();
