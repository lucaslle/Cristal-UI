import { addMonths, clampDate, monthEnd, monthStart } from './date';

/** Ce que le calendrier affiche : le jour qui a le focus, le premier mois, et le côté d'où glisse le mois qui arrive. */
export interface CalendarState {
  /** Jour qui porte l'arrêt de tabulation, toujours dans un mois affiché. */
  focused: Date;
  /** Premier jour du premier mois affiché. */
  first: Date;
  /** Sens du dernier changement de mois, pour faire glisser le nouveau mois du bon côté. */
  direction?: 'next' | 'prev';
}

export interface CalendarView {
  min?: Date;
  max?: Date;
  /** Nombre de mois affichés, 1 par défaut. */
  months?: number;
}

export const openAt = (date: Date, { min, max }: CalendarView): CalendarState => {
  const focused = clampDate(date, min, max);
  return { focused, first: monthStart(focused) };
};

/** Va à un jour : visible, l'affichage ne bouge pas ; plus tôt, son mois devient le premier ; plus tard, le dernier. */
export const goTo = (state: CalendarState, date: Date, { min, max, months = 1 }: CalendarView): CalendarState => {
  const focused = clampDate(date, min, max);
  if (focused < state.first) return { focused, first: monthStart(focused), direction: 'prev' };
  if (focused > monthEnd(addMonths(state.first, months - 1))) return { focused, first: addMonths(monthStart(focused), 1 - months), direction: 'next' };
  return { ...state, focused };
};

/** Boutons de mois : le premier mois et le jour avancent ou reculent d'un mois. */
export const stepMonth = (state: CalendarState, step: 1 | -1, { min, max }: CalendarView): CalendarState => ({
  focused: clampDate(addMonths(state.focused, step), min, max),
  first: addMonths(state.first, step),
  direction: step > 0 ? 'next' : 'prev',
});
