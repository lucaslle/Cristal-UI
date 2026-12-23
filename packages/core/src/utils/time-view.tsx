import { h } from '@stencil/core';
import { watchAffixes } from './affix';
import type { HalfProps } from './date-field';
import { Affix } from './field';
import type { Messages } from './i18n';
import { OptionList } from './listbox-view';
import { PopupPanel } from './popup-view';
import { formatTime } from './time';
import { iconClock } from '../icons/paths';

interface TimeBoxProps extends HalfProps {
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
        role="combobox"
        aria-autocomplete="none"
        aria-expanded={props.open ? 'true' : 'false'}
        aria-controls="listbox"
        aria-activedescendant={props.open && props.active >= 0 ? `option-${props.active}` : undefined}
        aria-labelledby={props.labelledBy}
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
      {props.affix !== 'start' && <Affix side="end" />}
    </span>
    <button class="toggle" part="button" type="button" tabIndex={-1} aria-label={props.toggleLabel} aria-expanded={props.open ? 'true' : 'false'} aria-controls="listbox" disabled={props.disabled || props.readonly} onClick={props.onToggle}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d={iconClock.join('')} />
      </svg>
    </button>
  </div>
);

interface TimeListProps {
  m: Messages;
  /** Horaires proposés, HH:MM. */
  slots: string[];
  value: string;
  active: number;
  open: boolean;
  panelRef: (el: HTMLElement) => void;
  onHover: (index: number) => void;
  onPick: (index: number) => void;
}

/** Liste des horaires proposés, dans le format de la langue. */
export const TimeList = ({ m, slots, value, panelRef, ...list }: TimeListProps) => (
  <PopupPanel panelRef={panelRef} part="listbox" animation="fade">
    <div class="list" id="listbox" role="listbox" aria-label={m.time.list}>
      <OptionList options={slots.map((slot) => ({ value: slot, label: formatTime(m.locale, slot), disabled: false }))} visible={slots.map((_, index) => index)} selection={[value]} multiple={false} {...list} />
    </div>
  </PopupPanel>
);
