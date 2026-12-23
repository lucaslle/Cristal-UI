import type { EventEmitter } from '@stencil/core';
import { formatDate, fromIso, parseDate, toIso } from './date';
import { settle } from './date-field';
import { type Moment, joinMoment, splitMoment } from './date-time';
import { byField } from './field-memory';
import { formatTime, parseTime } from './time';

/** Ce que la saisie de cr-date-time lit et écrit sur le composant. */
export interface MomentTyping {
  value: string;
  texts: Moment;
  inputs: Partial<Record<keyof Moment, HTMLInputElement>>;
  touched: boolean;
  before?: string;
  locale: () => string;
  crInput: EventEmitter<string>;
  crChange: EventEmitter<string>;
}

/** Textes affichés pour un moment ISO, dans le format de la langue. */
export const textsOf = (locale: string, value: string): Moment => {
  const { date, time } = splitMoment(value);
  return { date: formatDate(locale, fromIso(date)), time: formatTime(locale, time) };
};

/** Jour reconnu dans la saisie de date, AAAA-MM-JJ, ou une chaîne vide. */
export const typedDay = ({ texts, locale }: Pick<MomentTyping, 'texts' | 'locale'>) => toIso(parseDate(locale(), texts.date));

export const typedMoment = (field: Pick<MomentTyping, 'texts' | 'locale'>) => joinMoment(typedDay(field), parseTime(field.texts.time));

/** Frappe : le texte change, et la valeur suit dès que les deux moitiés sont reconnues. */
export const typeMoment = (field: MomentTyping, side: keyof Moment, text: string) => {
  field.before ??= field.value;
  field.texts = { ...field.texts, [side]: text };
  const next = typedMoment(field);
  if (next === field.value) return;
  byField(field, () => (field.value = next));
  field.crInput.emit(next);
};

/** Une saisie quittée : la date et l'heure reconnues sont remises au format. */
export const reformatMoment = (field: MomentTyping) => {
  const { date, time } = field.texts;
  field.texts = {
    date: settle(field.inputs.date, formatDate(field.locale(), fromIso(typedDay(field))) || date),
    time: settle(field.inputs.time, formatTime(field.locale(), parseTime(time) ?? '') || time),
  };
};

/** Le champ entier quitté, ou Entrée : un changement depuis le début de la saisie est validé une seule fois. */
export const commitMoment = (field: MomentTyping) => {
  if (field.before !== undefined && field.before !== field.value) field.crChange.emit(field.value);
  field.before = undefined;
};

/** Choix au calendrier ou dans la liste ; la moitié encore vide n'est pas réclamée tout de suite. */
export const chooseMoment = (field: MomentTyping, side: keyof Moment, text: string) => {
  typeMoment(field, side, text);
  if (field.texts.date && field.texts.time) field.touched = true;
  commitMoment(field);
};
