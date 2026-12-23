import { h } from '@stencil/core';
import { watchAffixes } from './affix';
import { createPopup } from './popup';
import { Affix } from './field';
import { iconCalendar } from '../icons/paths';

/** Pour deux boîtes sous un même libellé (cr-date-time) ; sans ces réglages, la boîte est seule dans son champ. */
export interface HalfProps {
  id?: string;
  part?: string;
  labelledBy?: string;
  /** Seul contenu placé dans la boîte ; les deux sans précision. */
  affix?: 'start' | 'end';
  /** Faux : l'erreur du champ concerne l'autre boîte, celle-ci ne s'anime pas. */
  frame?: boolean;
}

interface DateBoxProps extends HalfProps {
  inputRef: (el: HTMLInputElement) => void;
  toggleRef: (el: HTMLButtonElement) => void;
  text: string;
  required: boolean;
  readonly?: boolean;
  disabled: boolean;
  open: boolean;
  error: string;
  describedBy?: string;
  /** Nom du bouton : « Choisir une date », ou « Changer la date, » suivi de la date choisie. */
  toggleLabel: string;
  onInput: (event: Event) => void;
  onChange: () => void;
  onEnter: () => void;
  onToggle: () => void;
}

/** Champ de saisie de la date et bouton qui ouvre le calendrier. */
export const DateBox = (props: DateBoxProps) => (
  <div class={{ box: true, 'error-frame': props.frame ?? true }}>
    <span class="affixed" ref={watchAffixes}>
    {props.affix !== 'end' && <Affix side="start" />}
    <input
      ref={props.inputRef}
      id={props.id ?? 'control'}
      class="control"
      part={props.part ?? 'control'}
      type="text"
      autocomplete="off"
      value={props.text}
      required={props.required}
      readOnly={props.readonly}
      disabled={props.disabled}
      aria-labelledby={props.labelledBy}
      aria-invalid={props.error ? 'true' : undefined}
      aria-describedby={props.describedBy}
      onInput={props.onInput}
      onChange={props.onChange}
      onKeyDown={(event) => event.key === 'Enter' && props.onEnter()}
    />
    {props.affix !== 'start' && <Affix side="end" />}
    </span>
    <button
      ref={props.toggleRef}
      type="button"
      class="toggle"
      part="button"
      aria-label={props.toggleLabel}
      aria-haspopup="dialog"
      aria-expanded={props.open ? 'true' : 'false'}
      aria-controls="calendar"
      disabled={props.disabled || props.readonly}
      onClick={props.onToggle}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d={iconCalendar.join('')} />
      </svg>
    </button>
  </div>
);

/** Calendrier en fenêtre, ancré sous la boîte de saisie ; s'il avait le focus en se fermant, le focus revient au bouton. */
export const calendarPopup = (host: HTMLElement, panel: HTMLElement, toggle: HTMLElement | undefined, onClosed: () => void) =>
  createPopup({
    popup: panel,
    anchor: host.shadowRoot!.querySelector<HTMLElement>('.box')!,
    host,
    onOpen: () => undefined,
    onClose: () => {
      if (panel.contains(host.shadowRoot!.activeElement)) toggle?.focus();
      onClosed();
    },
  });

/**
 * Texte remis au format en quittant une saisie : écrit aussi dans l'élément. S'il est égal à celui du dernier rendu
 * (la même date retapée autrement, champ quitté aussitôt), le rendu ne réécrirait pas la saisie, qui garderait la frappe.
 */
export const settle = (input: HTMLInputElement | undefined, text: string) => {
  if (input) input.value = text;
  return text;
};
