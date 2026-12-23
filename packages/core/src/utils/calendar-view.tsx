import { h } from '@stencil/core';
import type { CalendarState } from './calendar-state';
import { type DayTest, addMonths, formatLong, inRange, monthEnd, monthWeeks, sameDay, today, weekDays } from './date';
import { dayMark, type Period } from './date-range';
import type { Messages } from './i18n';
import { iconChevronLeft, iconChevronRight } from '../icons/paths';

export interface CalendarProps extends CalendarState {
  /** Nombre de mois côte à côte, 1 par défaut. */
  months?: number;
  selected?: Date;
  min?: Date;
  max?: Date;
  /** Jours indisponibles dans l'intervalle : barrés et atteignables au clavier, mais refusés. */
  unavailable?: DayTest;
  locale: string;
  m: Messages;
  onMonth: (step: 1 | -1) => void;
  onPick: (date: Date) => void;
  onGridKeyDown: (event: KeyboardEvent) => void;
  /** Période (cr-date-range) : début, fin et jours compris sélectionnés et marqués ; sans elle, le jour choisi seul. */
  range?: Period;
  /** Jour survolé, pour prévisualiser la fin quand seul le début est posé. */
  hover?: Date;
  onHover?: (date?: Date) => void;
}

const NavIcon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" data-dir-icon>
    <path d={d} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
);

interface MonthProps extends Omit<CalendarProps, 'first' | 'onMonth' | 'onGridKeyDown'> {
  /** Premier jour du mois. */
  first: Date;
  /** Identifiant du nom du mois, qui nomme sa grille. */
  id: string;
  previous?: unknown;
  next?: unknown;
  onKeyDown: (event: KeyboardEvent) => void;
}

/** Un mois : son nom entre les boutons de mois qui lui reviennent, et sa grille de jours. */
const Month = ({ first, id, previous, next, focused, selected, min, max, unavailable, locale, m, direction, onPick, onKeyDown, range, hover, onHover }: MonthProps) => {
  const now = today();
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);
  return [
    <div class="header">
      {previous}
      <span class="month" id={id} aria-live="polite">
        {month}
      </span>
      {next}
    </div>,
    <div class="days">
      <table key={month} class="grid" role="grid" aria-labelledby={id} aria-multiselectable={range ? 'true' : undefined} data-direction={direction} onKeyDown={onKeyDown} onPointerLeave={() => onHover?.()}>
        <thead>
          <tr>
            {weekDays(m.firstDay).map((day) => (
              <th scope="col" abbr={long.format(day)}>
                {short.format(day)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(first, m.firstDay).map((week) => (
            <tr>
              {week.map((day) => {
                if (!day) return <td role="gridcell" />;
                const outside = !inRange(day, min, max);
                const off = !outside && unavailable?.(day);
                const mark = range ? dayMark(day, range.start, range.end, hover) : undefined;
                // Seuls le début, la fin et les jours compris sont choisis ; l'aperçu au survol ne l'est pas.
                const chosen = range ? !!mark && !mark.startsWith('preview') : sameDay(day, selected);
                const ends = chosen ? [mark?.includes('start') && m.range.start, mark?.includes('end') && m.range.end].filter(Boolean) : [];
                return (
                  <td role="gridcell" aria-selected={chosen ? 'true' : undefined}>
                    <button
                      type="button"
                      class="day"
                      data-mark={mark}
                      aria-label={[formatLong(locale, day), ...ends].join(', ')}
                      aria-current={sameDay(day, now) ? 'date' : undefined}
                      tabIndex={sameDay(day, focused) ? 0 : -1}
                      disabled={outside}
                      aria-disabled={off ? 'true' : undefined}
                      onClick={() => !off && onPick(day)}
                      onPointerEnter={() => onHover?.(off ? undefined : day)}
                    >
                      {day.getUTCDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>,
  ];
};

/** Calendrier du motif Date Picker Dialog de l'APG : un ou deux mois, une seule paire de boutons aux deux bouts, un seul jour dans le parcours de Tab. */
const Calendar = ({ first, months = 1, onMonth, onGridKeyDown, ...days }: CalendarProps) => {
  const { m, min, max } = days;
  const last = addMonths(first, months - 1);
  // Le bouton reste focalisable quand il ne mène nulle part : un bouton disabled perdrait le focus et casserait le piège à focus.
  const nav = (step: 1 | -1, blocked: boolean, label: string, d: string) => (
    <button type="button" class="nav" aria-label={label} aria-disabled={blocked ? 'true' : undefined} onClick={() => !blocked && onMonth(step)}>
      <NavIcon d={d} />
    </button>
  );
  const previous = nav(-1, !!min && first <= min, m.previousMonth, iconChevronLeft.join(''));
  const next = nav(1, !!max && monthEnd(last) >= max, m.nextMonth, iconChevronRight.join(''));
  if (months === 1) return <Month {...{ ...days, first, previous, next }} id="month" onKeyDown={onGridKeyDown} />;
  return (
    <div class="months">
      <div>
        <Month {...{ ...days, first, previous }} id="month" onKeyDown={onGridKeyDown} />
      </div>
      <div>
        <Month {...{ ...days, first: last, next }} id="month-2" onKeyDown={onGridKeyDown} />
      </div>
    </div>
  );
};

/** Dialogue modal : Tab tourne entre mois précédent, mois suivant et le jour focalisable, sans sortir du calendrier. */
const trapTab = (panel: HTMLElement, event: KeyboardEvent) => {
  event.preventDefault();
  const stops = Array.from(panel.querySelectorAll<HTMLElement>('.preset, .nav, .day[tabindex="0"]'));
  const index = stops.indexOf((panel.getRootNode() as ShadowRoot).activeElement as HTMLElement);
  stops[(index + (event.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
};

interface PanelProps extends CalendarProps {
  panelRef: (el: HTMLElement) => void;
  /** Bouton qui ouvre le calendrier : il gère lui-même son clic, le focus qui y va ne ferme pas le calendrier. */
  toggle?: HTMLElement;
  onClose: () => void;
  /** Nom du dialogue (« Choisir une date » par défaut). */
  label?: string;
}

/** Dialogue modal du calendrier : Tab y reste, Échap le ferme, un focus parti ailleurs (le champ de saisie) aussi. */
/** Les enfants (raccourcis de période) se placent à côté du mois, dans le parcours de Tab. */
export const CalendarPanel = ({ panelRef, toggle, onClose, label, ...calendar }: PanelProps, children: unknown[]) => {
  let panel: HTMLElement;
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Tab') trapTab(panel, event);
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  };
  const onFocusout = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && next !== toggle && !panel.contains(next)) onClose();
  };
  return (
    <div
      ref={(el) => panelRef((panel = el!))}
      id="calendar"
      class="popup calendar"
      part="calendar"
      popover="manual"
      role="dialog"
      aria-modal="true"
      aria-label={label ?? calendar.m.dateChoose}
      onKeyDown={onKeyDown}
      onFocusout={onFocusout}
    >
      {children.length ? (
        <div class="with-presets">
          {children}
          <div class="month-view">
            <Calendar {...calendar} />
          </div>
        </div>
      ) : (
        <Calendar {...calendar} />
      )}
    </div>
  );
};
