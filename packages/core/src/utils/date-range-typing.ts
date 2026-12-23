import type { EventEmitter } from '@stencil/core';
import { formatDate, fromIso, parseDate, toIso } from './date';
import type { DateRangeValue } from './date-range';
import { settle } from './date-field';
import { byField } from './field-memory';

type Side = 'start' | 'end';

/** Ce que la saisie de cr-date-range lit et écrit sur le composant. */
export interface RangeTyping extends DateRangeValue {
  texts: Record<Side, string>;
  inputs: Partial<Record<Side, HTMLInputElement>>;
  touched: boolean;
  before?: DateRangeValue;
  locale: () => string;
  crInput: EventEmitter<DateRangeValue>;
  crChange: EventEmitter<DateRangeValue>;
}

const value = ({ start, end }: DateRangeValue) => ({ start, end });

/** Textes affichés pour une période ISO, dans le format de la langue. */
export const textsOf = (locale: string, { start, end }: DateRangeValue) => ({ start: formatDate(locale, fromIso(start)), end: formatDate(locale, fromIso(end)) });

/** Frappe dans une saisie : la date reconnue devient la valeur (« modification en cours ») ; le texte reste tel quel. */
export const typeIn = (field: RangeTyping, side: Side, text: string) => {
  field.texts = { ...field.texts, [side]: text };
  field.before ??= value(field);
  const iso = toIso(parseDate(field.locale(), text));
  if (iso === field[side]) return;
  byField(field, () => (field[side] = iso));
  field.crInput.emit(value(field));
};

/** Une saisie quittée (même pour l'autre date) : les dates reconnues sont remises au format. */
export const reformat = (field: RangeTyping) => {
  const again = (text: string) => formatDate(field.locale(), parseDate(field.locale(), text)) || text;
  field.texts = { start: settle(field.inputs.start, again(field.texts.start)), end: settle(field.inputs.end, again(field.texts.end)) };
};

/** Le champ entier quitté (ou Entrée) : un changement depuis le début de la saisie est validé, une seule fois pour les deux dates. */
export const commit = (field: RangeTyping) => {
  reformat(field);
  if (field.before && (field.before.start !== field.start || field.before.end !== field.end)) field.crChange.emit(value(field));
  field.before = undefined;
};

/** Période posée d'un coup (calendrier, raccourci) : textes au format, valeur et les deux signaux. */
export const setRange = (field: RangeTyping, next: DateRangeValue) => {
  // Le début seul vient d'être choisi : la fin n'est pas encore attendue.
  if (next.end) field.touched = true;
  field.texts = textsOf(field.locale(), next);
  if (next.start === field.start && next.end === field.end) return;
  byField(field, () => ((field.start = next.start), (field.end = next.end)));
  field.crInput.emit(value(field));
  field.crChange.emit(value(field));
};
