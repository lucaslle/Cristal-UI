import { h } from '@stencil/core';
import { CalendarPanel, type CalendarProps } from './calendar-view';
import { inRange, toIso } from './date';
import { parsePreset, presetRange } from './date-range';
import type { Messages } from './i18n';
import { readOptions } from './listbox';
import { iconCheck } from '../icons/paths';

export interface Preset {
  label: string;
  range: [Date, Date];
}

/** Raccourcis demandés : les prêts à l'emploi (mots-clés de presets, calculés à partir d'aujourd'hui), puis les options de l'application. */
export const presetsOf = (host: HTMLElement, keys: string | undefined, m: Messages, now: Date): Preset[] => [
  ...(keys ?? '').split(/\s+/).flatMap((key) => {
    const range = presetRange(key, now);
    return range ? [{ label: m.presets[key], range }] : [];
  }),
  ...readOptions(host).flatMap((option) => {
    const range = parsePreset(option.value);
    return range ? [{ label: option.label, range }] : [];
  }),
];

interface RangeCalendarProps extends CalendarProps {
  panelRef: (el: HTMLElement) => void;
  toggle?: HTMLElement;
  onClose: () => void;
  label: string;
  presets: Preset[];
  onPreset: (range: [Date, Date]) => void;
}

/** Calendrier de la plage, avec ses raccourcis à côté du mois : celui de la période en cours est enfoncé, ceux dont un bout est hors bornes ou bloqué, indisponibles. */
export const RangeCalendar = ({ presets, onPreset, ...panel }: RangeCalendarProps) => {
  const { m, min, max, range, unavailable } = panel;
  const current = `${toIso(range?.start)}/${toIso(range?.end)}`;
  return (
    <CalendarPanel {...panel}>
      {presets.length > 0 && (
        <ul class="presets" part="presets" aria-label={m.range.presets}>
          {presets.map(({ label, range: [start, end] }) => {
            const pressed = `${toIso(start)}/${toIso(end)}` === current;
            const blocked = [start, end].some((day) => !inRange(day, min, max) || unavailable?.(day));
            return (
              <li>
                <button type="button" class="preset" part="preset" aria-pressed={pressed ? 'true' : 'false'} aria-disabled={blocked ? 'true' : undefined} onClick={() => !blocked && onPreset([start, end])}>
                  {label}
                  {pressed && (
                    <svg class="check" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                      <path d={iconCheck.join('')} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </CalendarPanel>
  );
};
