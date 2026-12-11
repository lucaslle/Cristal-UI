import { langOf } from './i18n';
import { advancedEn } from './messages-advanced-en';
import { advancedFr } from './messages-advanced-fr';

export type AdvancedMessages = typeof advancedEn;

/** Textes des composants avancés, hors de t() : les autres composants ne les embarquent pas (seuils de poids). */
export const tAdvanced = (el: Element): AdvancedMessages => (langOf(el) === 'fr' ? advancedFr : advancedEn);
