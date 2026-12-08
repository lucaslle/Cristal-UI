import { h } from '@stencil/core';
import { watchAffixes } from './affix';
import { Affix } from './field';
import { iconClock } from '../icons/paths';

interface TimeBoxProps {
  inputRef: (el: HTMLInputElement) => void;
  text: string;
  open: boolean;
  /** Index de l'horaire mis en avant dans la liste ouverte, -1 sans. */
  active: number;
  error: string;
  describedBy?: string;
  required: boolean;
  readonly?: boolean;
  disabled: boolean;
  toggleLabel: string;
  onInput: (event: Event) => void;
  onChange: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onToggle: () => void;
}

/** Saisie de l'heure (combobox éditable de l'APG, sans autocomplétion) et bouton qui ouvre la liste, hors du parcours de Tab. */
export const TimeBox = (props: TimeBoxProps) => (
  <div class="box error-frame">
    <span class="affixed" ref={watchAffixes}>
      <Affix side="start" />
      <input
        ref={props.inputRef}
        id="control"
        class="control"
        part="control"
        type="text"
        autocomplete="off"
        role="combobox"
        aria-autocomplete="none"
        aria-expanded={props.open ? 'true' : 'false'}
        aria-controls="listbox"
        aria-activedescendant={props.open && props.active >= 0 ? `option-${props.active}` : undefined}
        aria-invalid={props.error ? 'true' : undefined}
        aria-describedby={props.describedBy}
        value={props.text}
        required={props.required}
        readOnly={props.readonly}
        disabled={props.disabled}
        onInput={props.onInput}
        onChange={props.onChange}
        onKeyDown={props.onKeyDown}
      />
      <Affix side="end" />
    </span>
    <button class="toggle" part="button" type="button" tabIndex={-1} aria-label={props.toggleLabel} aria-expanded={props.open ? 'true' : 'false'} aria-controls="listbox" disabled={props.disabled || props.readonly} onClick={props.onToggle}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d={iconClock.join('')} />
      </svg>
    </button>
  </div>
);
