import { type DayTest, dateProblem, fromIso, parseDate, toIso } from './date';
import type { Messages } from './i18n';
import { timeProblem, timeSlots } from './time';

/** Les deux moitiés d'un moment : date et heure, en ISO dans la valeur, ou telles que tapées dans les saisies. */
export type Moment = Record<'date' | 'time', string>;

export interface MomentLimits {
  /** Premier et dernier moments, AAAA-MM-JJTHH:MM ; une date seule vaut pour toute la journée. */
  min?: string;
  max?: string;
  /** Heures d'ouverture, les mêmes chaque jour. */
  minTime?: string;
  maxTime?: string;
  step?: number;
}

export const splitMoment = (value = ''): Moment => {
  const [date = '', time = ''] = value.split('T');
  return { date, time };
};

/** AAAA-MM-JJTHH:MM, ou une chaîne vide tant qu'une moitié manque. */
export const joinMoment = (date?: string, time?: string) => (date && time ? `${date}T${time}` : '');

/** Première et dernière heures possibles un jour donné : les heures d'ouverture, resserrées le premier et le dernier jour. */
const dayHours = (day: string, { min, max, minTime = '', maxTime = '' }: MomentLimits) => {
  const [first, last] = [splitMoment(min), splitMoment(max)];
  const from = first.date === day && first.time > minTime ? first.time : minTime;
  const to = last.date === day && last.time && (!maxTime || last.time < maxTime) ? last.time : maxTime;
  return [from || undefined, to || undefined] as const;
};

/** Horaires proposés un jour donné ; tous ceux des heures d'ouverture sans date. */
export const daySlots = (day: string, limits: MomentLimits) => {
  const [from = '', to = '24'] = dayHours(day, limits);
  return timeSlots(limits.minTime, limits.maxTime, limits.step).filter((slot) => slot >= from && slot <= to);
};

/** Le premier ou le dernier jour n'a plus aucun horaire : il est indisponible (les autres jours les ont tous). */
export const noSlot = (day: string, limits: MomentLimits) => [limits.min, limits.max].some((bound) => splitMoment(bound).date === day) && !daySlots(day, limits).length;

export interface MomentProblem {
  target: keyof Moment;
  flag: keyof ValidityStateFlags;
  message: string;
}

/** Premier problème, sur la saisie concernée : la date, puis l'heure de ce jour, puis la moitié qui manque, même sans required. */
export const momentProblem = (texts: Moment, m: Messages, required: boolean, limits: MomentLimits, unavailable: DayTest): MomentProblem | undefined => {
  const bounds = [limits.min, limits.max].map((bound) => fromIso(splitMoment(bound).date));
  const day = toIso(parseDate(m.locale, texts.date));
  const checks = [
    ['date', ...dateProblem(texts.date, m.locale, m, false, bounds[0], bounds[1], unavailable)],
    ['time', ...timeProblem(texts.time, m.locale, m, false, ...dayHours(day, limits))],
  ] as const;
  for (const [target, flag, message] of checks) if (flag) return { target, flag, message };
  const [date, time] = [texts.date.trim(), texts.time.trim()];
  if (!date && time) return { target: 'date', flag: 'valueMissing', message: m.dateTime.dateMissing };
  if (date && !time) return { target: 'time', flag: 'valueMissing', message: m.dateTime.timeMissing };
  return required && !date ? { target: 'date', flag: 'valueMissing', message: m.required } : undefined;
};
