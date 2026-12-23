import type { Messages } from './i18n';
import { keyMove } from './listbox';

const pad = (value: number) => String(value).padStart(2, '0');
const toMinutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
const fromMinutes = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/**
 * Lit une heure tapée librement : 14:30, 14h30, 14.30, 14 30, 1430, 930, 14, 14h, et 2:30 pm, 2 p.m., 12 am
 * (quelle que soit la langue) ; rend HH:MM sur 24 heures, ou undefined si l'heure est impossible.
 */
export const parseTime = (text: string) => {
  let rest = text.trim().toLowerCase();
  const meridiem = /\s*([ap])\.?\s*m\.?$/.exec(rest);
  if (meridiem) rest = rest.slice(0, meridiem.index);
  const parts = /^(\d{1,2})(?:\s*[:h.\s]\s*(\d{2})|h)?$/.exec(rest) ?? /^(\d{1,2})(\d{2})$/.exec(rest);
  if (!parts) return undefined;
  let hours = Number(parts[1]);
  const minutes = Number(parts[2] ?? 0);
  if (minutes > 59) return undefined;
  if (meridiem) {
    if (hours < 1 || hours > 12) return undefined;
    hours = (hours % 12) + (meridiem[1] === 'p' ? 12 : 0);
  }
  return hours > 23 ? undefined : `${pad(hours)}:${pad(minutes)}`;
};

/** HH:MM dans la langue : 14:30 en français, 2:30 PM en anglais ; l'espace insécable d'Intl devient une espace simple. */
export const formatTime = (locale: string, value: string) => {
  if (!/^\d{2}:\d{2}$/.test(value)) return '';
  const date = new Date(Date.UTC(2000, 0, 1, Number(value.slice(0, 2)), Number(value.slice(3, 5))));
  // Sur 24 heures, l'heure a deux chiffres (09:05, comme le format rappelé) ; sur 12 heures, non (9:05 AM).
  const twelve = ['h11', 'h12'].includes(new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle ?? '');
  return new Intl.DateTimeFormat(locale, { hour: twelve ? 'numeric' : '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(date).replace(/[\u202f\u00a0]/g, ' ');
};

/** Horaires proposés, de min à max inclus (toute la journée par défaut), tous les step minutes. */
export const timeSlots = (min = '00:00', max = '23:59', step = 30) => {
  const slots: string[] = [];
  for (let minutes = toMinutes(min); minutes <= toMinutes(max); minutes += Math.max(1, step)) slots.push(fromMinutes(minutes));
  return slots;
};

/** Index de l'horaire à mettre en avant : celui de la valeur, sinon le plus proche (le premier à égalité), sinon le premier. */
export const nearestSlot = (slots: string[], value: string) => {
  if (!parseTime(value)) return 0;
  const target = toMinutes(value);
  return slots.reduce((best, slot, index) => (Math.abs(toMinutes(slot) - target) < Math.abs(toMinutes(slots[best]) - target) ? index : best), 0);
};

/** Contrainte non respectée par l'heure saisie : drapeau de validité et message, ou rien. */
export const timeProblem = (text: string, locale: string, m: Messages, required: boolean, min?: string, max?: string): [keyof ValidityStateFlags | undefined, string] => {
  if (!text.trim()) return required ? ['valueMissing', m.required] : [undefined, ''];
  const value = parseTime(text);
  if (!value) return ['badInput', m.time.format];
  const range = m.time.range(min ? formatTime(locale, min) : '', max ? formatTime(locale, max) : '');
  if (min && value < min) return ['rangeUnderflow', range];
  if (max && value > max) return ['rangeOverflow', range];
  return [undefined, ''];
};

interface TimeKeyActions {
  show: () => void;
  close: () => void;
  move: (index: number) => void;
  pick: (index: number) => void;
  /** Entrée, liste fermée : valide la saisie et envoie le formulaire. */
  enter: () => void;
}

/** Touches de la saisie d'heure (motif combobox de l'APG) : flèche bas ouvre, flèches, Début et Fin parcourent, Entrée choisit, Échap et Tab ferment. */
export const onTimeKey = (event: KeyboardEvent, { open, slots, active }: { open: boolean; slots: string[]; active: number }, act: TimeKeyActions) => {
  if (event.key === 'Tab') return open ? act.close() : undefined;
  const next = open ? keyMove(event.key, slots.map((value) => ({ value, label: value, disabled: false })), active) : undefined;
  let run: (() => void) | undefined;
  if (event.key === 'ArrowDown' && (!open || event.altKey)) run = act.show;
  else if (event.key === 'Escape' && open) run = act.close;
  else if (event.key === 'Enter') run = () => (open && active >= 0 ? act.pick(active) : act.enter());
  else if (next !== undefined) run = () => act.move(next);
  if (!run) return;
  event.preventDefault();
  run();
};
