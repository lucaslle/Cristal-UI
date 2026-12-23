import { MixedInCtor, State } from '@stencil/core';
import { revealInList } from './listbox';
import { createPopup, type Popup } from './popup';
import { nearestSlot, onTimeKey, parseTime } from './time';

interface TimeListHost {
  el: HTMLElement;
  readonly: boolean;
  isDisabled: boolean;
  /** Calendrier du même champ, fermé quand la liste s'ouvre. */
  popup?: Popup;
  slots: () => string[];
  timeText: () => string;
  timeInput: () => HTMLInputElement | undefined;
  pickSlot: (slot: string) => void;
  submit: () => void;
}

/** Ce que le champ déclare lui-même. */
const host = (field: unknown) => field as TimeListHost;

/** Liste d'horaires des champs d'heure : ouverture, clavier et choix, déclarés une seule fois : `Mixin(fieldProps, timeListField)`. */
export const timeListField = <B extends MixedInCtor>(Base: B) => {
  class TimeListField extends Base {
    @State() listOpen = false;
    @State() active = -1;

    listPanel?: HTMLElement;
    list?: Popup;

    /** À appeler au premier rendu : la liste, ancrée sous la boîte de l'heure. */
    createList() {
      const { el, timeInput } = host(this);
      this.list = createPopup({ popup: this.listPanel!, anchor: timeInput()!.closest('.box')!, host: el, onOpen: () => (this.listOpen = true), onClose: () => (this.listOpen = false) });
    }

    /** À appeler après chaque rendu : garde l'horaire mis en avant visible. */
    listRendered() {
      if (this.listOpen) revealInList(this.listPanel?.querySelector<HTMLElement>('[data-active]'));
    }

    showList = () => {
      const { readonly, isDisabled, popup, slots, timeText } = host(this);
      if (readonly || isDisabled) return;
      void popup?.close();
      this.active = nearestSlot(slots(), parseTime(timeText()) ?? '');
      this.list?.open();
    };

    toggleList = () => {
      if (this.list?.isOpen()) return void this.list.close();
      this.showList();
      host(this).timeInput()?.focus();
    };

    pickTime = (index: number) => {
      const { slots, timeInput, pickSlot } = host(this);
      const slot = slots()[index];
      void this.list?.close();
      timeInput()?.focus();
      pickSlot(slot);
    };

    onTimeKeyDown = (event: KeyboardEvent) =>
      onTimeKey(event, { open: !!this.list?.isOpen(), slots: host(this).slots(), active: this.active }, {
        show: this.showList,
        close: () => void this.list?.close(),
        move: (index) => (this.active = index),
        pick: this.pickTime,
        enter: host(this).submit,
      });
  }
  return TimeListField;
};
