import { h } from '@stencil/core';
import { DateBox } from './date-field';
import type { Moment } from './date-time';
import type { Messages } from './i18n';
import { TimeBox } from './time-view';

type Side = keyof Moment;

interface MomentBoxesProps {
  m: Messages;
  texts: Moment;
  /** Saisie fautive : elle seule porte aria-invalid et l'animation de l'erreur. */
  invalid?: Side;
  required: boolean;
  readonly?: boolean;
  disabled: boolean;
  open: boolean;
  listOpen: boolean;
  active: number;
  describedBy?: string;
  /** Nom du bouton du calendrier, avec la date choisie. */
  dateLabel: string;
  inputRef: (side: Side, el: HTMLInputElement) => void;
  toggleRef: (el: HTMLButtonElement) => void;
  onInput: (side: Side, text: string) => void;
  onChange: () => void;
  onEnter: () => void;
  onTimeKeyDown: (event: KeyboardEvent) => void;
  onCalendar: () => void;
  onList: () => void;
  /** Le focus arrive du côté de la date : la liste d'horaires se ferme. */
  onDateFocus: () => void;
}

/** Saisies de la date et de l'heure côte à côte, chacune nommée par le libellé du champ et « date » ou « heure ». */
export const MomentBoxes = ({ m, texts, invalid, required, readonly, disabled, describedBy, ...props }: MomentBoxesProps) => {
  const half = (side: Side) => ({
    ...{ text: texts[side], required, readonly, disabled, describedBy, onChange: props.onChange },
    part: `control ${side}`,
    labelledBy: `label ${side}-word`,
    error: invalid === side ? side : '',
    frame: invalid === side,
    inputRef: (el: HTMLInputElement) => props.inputRef(side, el),
    onInput: (event: Event) => props.onInput(side, (event.target as HTMLInputElement).value),
  });
  return (
    <div class="moment">
      <div class="half" onFocusin={props.onDateFocus}>
        <span class="sr" id="date-word">
          {m.dateTime.date}
        </span>
        <DateBox {...half('date')} affix="start" open={props.open} toggleRef={props.toggleRef} toggleLabel={props.dateLabel} onEnter={props.onEnter} onToggle={props.onCalendar} />
      </div>
      <div class="half time">
        <span class="sr" id="time-word">
          {m.dateTime.time}
        </span>
        <TimeBox {...half('time')} id="control-time" affix="end" open={props.listOpen} active={props.active} toggleLabel={m.time.choose} onKeyDown={props.onTimeKeyDown} onToggle={props.onList} />
      </div>
    </div>
  );
};
