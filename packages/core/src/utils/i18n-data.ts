import { langOf } from './i18n';
import { dataEn } from './messages-data-en';
import { dataFr } from './messages-data-fr';

export type DataMessages = typeof dataEn;

/** Textes des composants de données, hors de t() : les autres composants ne les embarquent pas (seuils de poids). */
export const tData = (el: Element): DataMessages => (langOf(el) === 'fr' ? dataFr : dataEn);
