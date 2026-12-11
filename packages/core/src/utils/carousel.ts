import type { AdvancedMessages } from './i18n-advanced';

/**
 * Cause d'arrêt du défilement automatique. hover et hidden repartent seuls (fin du survol, onglet revenu) ;
 * focus et user attendent que la personne relance le défilement par le bouton.
 */
export type CarouselStop = 'none' | 'hover' | 'hidden' | 'focus' | 'user';

/** Diapositive voisine : reste au bord sans loop, revient à l'autre bout avec. */
export const carouselStep = (index: number, count: number, step: 1 | -1, loop: boolean) =>
  loop ? (index + step + count) % count : Math.min(Math.max(index + step, 0), count - 1);

/** Nom d'une diapositive : « Face, 2 sur 5 », ou la position seule sans titre. */
export const slideLabel = (position: number, count: number, title: string | undefined, m: AdvancedMessages) =>
  title ? `${title}, ${m.slideOf(position, count)}` : m.slideOf(position, count);

/** Le défilement automatique tourne-t-il ? « Réduire les animations » démarre le carrousel arrêté (stop user). */
export const canRun = (stopped: CarouselStop, autoplay: boolean, count: number) => autoplay && count > 1 && stopped === 'none';
