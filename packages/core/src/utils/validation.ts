import type { Messages } from './i18n';
import { replayError } from './field-error';
import { fieldStates } from './states';

export type FieldKind = 'text' | 'email' | 'url' | 'number' | 'checkbox' | 'select' | 'select-multiple';

export const validationMessage = (validity: ValidityState | undefined, kind: FieldKind, m: Messages): string => {
  if (!validity || validity.valid) return '';
  if (validity.valueMissing) return missingMessage(kind, m);
  if (validity.typeMismatch) return kind === 'email' ? m.email : kind === 'url' ? m.url : m.format;
  if (validity.badInput) return m.number;
  return m.invalid;
};

export const missingMessage = (kind: FieldKind, m: Messages) =>
  kind === 'checkbox' ? m.checkbox : kind === 'select' ? m.select : kind === 'select-multiple' ? m.selectMultiple : m.required;

export const kindOf = (type: string): FieldKind =>
  type === 'email' || type === 'url' || type === 'number' ? type : 'text';

/**
 * Envoi refusé : masque la bulle du navigateur, rejoue l'animation d'erreur et met le focus sur le premier champ invalide.
 * Un récapitulatif des erreurs dans le formulaire prend le focus à la place. `invalid` est l'élément que le navigateur valide.
 */
export const handleInvalid = (event: Event, host: HTMLElement, focusTarget?: HTMLElement, invalid: Element = host) => {
  event.preventDefault();
  replayError(host);
  const form = host.closest('form');
  if (!form?.querySelector('cr-error-summary') && form?.querySelector(':invalid') === invalid) focusTarget?.focus();
};

let pressed = false;
const waiting = new Set<() => void>();

const release = () => {
  pressed = false;
  waiting.forEach((show) => show());
  waiting.clear();
};

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', () => (pressed = true), true);
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
}

/**
 * Montre l'erreur d'un champ qu'on vient de quitter. Quitté en appuyant sur un bouton, il attend le relâchement :
 * affichée pendant l'appui, l'erreur décalerait le bouton sous le pointeur et le clic se perdrait.
 */
export const afterPress = (show: () => void) => {
  if (pressed) waiting.add(show);
  else show();
};

interface FieldState {
  error?: string;
  readonly: boolean;
  disabled: boolean;
}

/** Règles communes aux champs : lecture seule et désactivé restent valides, puis un message `error` l'emporte sur la validité propre du champ. */
export const fieldValidity = ({ error, readonly, disabled }: FieldState, flags: ValidityStateFlags, message: string) =>
  readonly || disabled ? { flags: {}, message: '' } : error ? { flags: { customError: true }, message: error } : { flags, message };

/** Remplace `internals.setValidity` dans les champs : mêmes arguments, règles communes appliquées. */
export const setFieldValidity = (field: FieldState & { internals: ElementInternals }, flags: ValidityStateFlags, message: string, anchor?: HTMLElement) => {
  const result = fieldValidity(field, flags, message);
  field.internals.setValidity(result.flags, result.message, anchor);
  // Les états stylables (:state) suivent la validité qu'on vient de poser.
  fieldStates(field);
};

/**
 * Entrée dans un champ envoie son formulaire. La valeur et la validité ne sont transmises qu'au rendu, et Entrée peut suivre
 * la dernière frappe avant lui : on les transmet d'abord, sinon le formulaire part avec l'ancienne valeur.
 */
export const submitForm = (field: { internals: ElementInternals; componentDidRender: () => void }) => {
  field.componentDidRender();
  field.internals.form?.requestSubmit();
};
