import { type DayTest, addDays, dateProblem, fromIso, monthEnd, monthStart, parseDate } from './date';
import type { Messages } from './i18n';

/** Valeur de cr-date-range et détail de ses événements : deux dates ISO, vides sans date. */
export interface DateRangeValue {
  start: string;
  end: string;
}

/** Ce que le formulaire reçoit : name-start et name-end, rien si les deux sont vides. */
export const rangeFormData = (name: string | undefined, { start, end }: DateRangeValue) => {
  const data = new FormData();
  if (name) Object.entries({ start, end }).forEach(([side, value]) => data.append(`${name}-${side}`, value));
  return start || end ? data : null;
};

export interface Period {
  start?: Date;
  end?: Date;
}

/** Deux jours, du plus ancien au plus récent ; un seul jour est une période valide. */
export const orderRange = (a: Date, b: Date): [Date, Date] => (a <= b ? [a, b] : [b, a]);

/** Choix d'un jour au calendrier : le premier pose le début (fin vidée), le second termine la période, remise dans l'ordre. */
export const pickDay = ({ start, end }: Period, day: Date): Period & { done: boolean } => {
  if (!start || end) return { start: day, end: undefined, done: false };
  const [from, to] = orderRange(start, day);
  return { start: from, end: to, done: true };
};

/**
 * Marque d'un jour du calendrier : start, end (les deux pour une période d'un jour), inside ; avec seulement le début,
 * preview jusqu'au jour survolé, qui est aussi la fin prévue.
 */
export const dayMark = (day: Date, start?: Date, end?: Date, hover?: Date) => {
  if (!start) return undefined;
  const last = end ?? hover;
  if (!last) return day.getTime() === start.getTime() ? 'start' : undefined;
  const [from, to] = orderRange(start, last);
  const marks = [day.getTime() === from.getTime() && 'start', day.getTime() === to.getTime() && 'end'].filter(Boolean);
  if (end) return marks.length ? marks.join(' ') : day > from && day < to ? 'inside' : undefined;
  if (day.getTime() === start.getTime()) return 'start';
  return day >= from && day <= to ? (day.getTime() === last.getTime() ? 'preview end' : 'preview') : undefined;
};

/** Raccourcis prêts à l'emploi, par rapport à aujourd'hui (inclus) ; le mois dernier suit le calendrier réel. */
export const presetRange = (key: string, today: Date): [Date, Date] | undefined => {
  const lastMonthEnd = addDays(monthStart(today), -1);
  const ranges: Record<string, [Date, Date]> = {
    today: [today, today],
    'last-7-days': [addDays(today, -6), today],
    'last-30-days': [addDays(today, -29), today],
    'this-month': [monthStart(today), today],
    'last-month': [monthStart(lastMonthEnd), monthEnd(lastMonthEnd)],
  };
  return ranges[key];
};

/** Raccourci propre : un intervalle ISO 8601, « 2025-01-08/2025-02-04 », dans l'ordre. */
export const parsePreset = (value: string): [Date, Date] | undefined => {
  const [start, end] = value.split('/').map(fromIso);
  return start && end && start <= end ? [start, end] : undefined;
};

export interface RangeProblem {
  target: 'start' | 'end';
  flag: keyof ValidityStateFlags;
  message: string;
}

/** Premier problème de la période, sur la saisie concernée : chaque date comme le sélecteur de date, puis manque, puis ordre. */
export const rangeProblem = (startText: string, endText: string, locale: string, m: Messages, required: boolean, min?: Date, max?: Date, unavailable?: DayTest): RangeProblem | undefined => {
  for (const [target, text] of [['start', startText], ['end', endText]] as const) {
    const [flag, message] = dateProblem(text, locale, m, false, min, max, unavailable);
    if (flag) return { target, flag, message };
  }
  const [start, end] = [parseDate(locale, startText), parseDate(locale, endText)];
  if (required && !start && !end) return { target: 'start', flag: 'valueMissing', message: m.required };
  if (required && !start) return { target: 'start', flag: 'valueMissing', message: m.range.startMissing };
  if (required && !end) return { target: 'end', flag: 'valueMissing', message: m.range.endMissing };
  if (start && end && end < start) return { target: 'end', flag: 'rangeUnderflow', message: m.range.order };
  return undefined;
};
