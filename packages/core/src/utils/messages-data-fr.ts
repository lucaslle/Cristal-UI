import type { dataEn } from './messages-data-en';

/** Textes intégrés des composants de données (chiffre clé, liste, arborescence, frise), lus par tData. */
export const dataFr: typeof dataEn = {
  locale: 'fr-FR',
  notProvided: 'non renseigné',
  treeEmpty: 'Aucun élément',
  timelineEmpty: 'Aucun événement',
  changeUp: (percent, period) => `en hausse de ${percent}${period ? ` ${period}` : ''}`,
  changeDown: (percent, period) => `en baisse de ${percent}${period ? ` ${period}` : ''}`,
  changeSteady: (period) => `stable${period ? ` ${period}` : ''}`,
};
