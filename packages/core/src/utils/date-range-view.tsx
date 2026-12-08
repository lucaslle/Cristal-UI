import { h } from '@stencil/core';
import { watchAffixes } from './affix';
import { Affix } from './field';
import type { Messages } from './i18n';
import { iconCalendar } from '../icons/paths';

type Side = 'start' | 'end';

interface RangeBoxProps {
  m: Messages;
  inputRef: (side: Side, el: HTMLInputElement) => void;
  toggleRef: (el: HTMLButtonElement) => void;
  texts: Record<Side, string>;
  /** Saisie fautive, qui porte aria-invalid. */
  invalid?: Side;
  required: boolean;
  readonly?: boolean;
  disabled: boolean;
  open: boolean;
  describedBy?: string;
  onInput: (side: Side, event: Event) => void;
  onChange: () => void;
  /** Le focus quitte la boîte (pas pour passer d'une date à l'autre ou au bouton). */
  onLeave: () => void;
  onEnter: () => void;
  onToggle: () => void;
}

/** Deux saisies (du, au) dans une même boîte, puis le bouton du calendrier ; chacune est nommée par le libellé et « du » ou « au ». */
export const RangeBox = (props: RangeBoxProps) => (
  <div class="box error-frame" onFocusout={(event: FocusEvent) => !(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node) && props.onLeave()}>
    <span class="affixed" ref={watchAffixes}>
      <Affix side="start" />
      {(['start', 'end'] as const).map((side) => [
        side === 'end' && (
          <span class="dash" aria-hidden="true">
            –
          </span>
        ),
        <span class="sr" id={`${side}-word`}>
          {side === 'start' ? props.m.range.from : props.m.range.to}
        </span>,
        <input
          ref={(el) => props.inputRef(side, el!)}
          id={side === 'start' ? 'control' : 'control-end'}
          class="control"
          part={`control ${side}`}
          type="text"
          autocomplete="off"
          value={props.texts[side]}
          required={props.required}
          readOnly={props.readonly}
          disabled={props.disabled}
          aria-labelledby={`label ${side}-word`}
          aria-invalid={props.invalid === side ? 'true' : undefined}
          aria-describedby={props.describedBy}
          onInput={(event) => props.onInput(side, event)}
          onChange={props.onChange}
          onKeyDown={(event) => event.key === 'Enter' && props.onEnter()}
        />,
      ])}
      <Affix side="end" />
    </span>
    <button
      ref={props.toggleRef}
      type="button"
      class="toggle"
      part="button"
      aria-label={props.m.range.choose}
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
