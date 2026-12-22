import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { FieldHeader, describedBy } from '../../utils/field';
import { t } from '../../utils/i18n';
import { keyMove, revealInList } from '../../utils/listbox';
import { OptionList } from '../../utils/listbox-view';
import { createPopup, type Popup } from '../../utils/popup';
import { PopupPanel } from '../../utils/popup-view';
import { formatTime, nearestSlot, parseTime, timeProblem, timeSlots } from '../../utils/time';
import { TimeBox } from '../../utils/time-view';
import { settle } from '../../utils/date-field';
import { afterPress, handleInvalid, setFieldValidity } from '../../utils/validation';

/**
 * Sélecteur d'heure : heure tapée dans le format de la langue (14:30 en français, 2:30 PM en anglais, saisie libre)
 * ou choisie dans une liste d'horaires bornée (motif combobox de l'APG). La valeur s'écrit HH:MM sur 24 heures.
 * @slot start - Contenu placé dans la bordure, avant l'heure.
 * @slot end - Contenu placé dans la bordure, après l'heure.
 * @part label - Le libellé.
 * @part control - La saisie.
 * @part button - Le bouton qui ouvre la liste.
 * @part listbox - La liste des horaires.
 * @part option - Un horaire.
 * @part hint - Le format attendu.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-time-picker',
  styleUrls: ['../../global/dir.css', '../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/popup.css', '../../global/popup-animations.css', '../../global/popup-keyframes.css', '../../global/field-error.css', '../../global/field-error-motion.css', '../cr-date-picker/cr-date-picker.css', 'cr-time-picker.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrTimePicker extends Mixin(fieldProps) {
  @Element() el!: HTMLCrTimePickerElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus du champ (obligatoire). */
  @Prop() label!: string;
  /** Heure choisie, au format HH:MM sur 24 heures ; chaîne vide sans heure. */
  @Prop({ mutable: true }) value = '';
  /** Première heure possible, HH:MM. */
  @Prop() min?: string;
  /** Dernière heure possible, HH:MM. */
  @Prop() max?: string;
  /** Intervalle, en minutes, entre deux horaires proposés ; une heure tapée hors intervalle reste acceptée. */
  @Prop() step = 30;

  /** Émis quand l'heure change (choix dans la liste, ou champ quitté après saisie) ; detail : HH:MM, ou une chaîne vide. */
  @Event() crChange: EventEmitter<string>;
  /** Émis quand l'heure change en cours de saisie ou au choix dans la liste ; detail : HH:MM, vide si elle n'est pas reconnue. */
  @Event() crInput: EventEmitter<string>;

  @State() text = '';
  @State() open = false;
  @State() active = -1;
  @State() touched = false;

  private input?: HTMLInputElement;
  private panel?: HTMLElement;
  private popup?: Popup;
  private initialValue = '';
  private fromField = false;
  private valueBeforeTyping?: string;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.input);
  }

  @Watch('value')
  valueChanged(next: string) {
    if (!this.fromField) this.initialValue = next;
    // Une heure illisible vaut une valeur vide : le texte tapé reste, pour que la personne le corrige.
    if ((parseTime(this.text) ?? '') !== next) this.text = formatTime(this.locale(), next);
  }

  componentWillLoad() {
    this.initialValue = this.value;
    this.text = formatTime(this.locale(), this.value);
  }

  componentDidLoad() {
    const box = this.el.shadowRoot!.querySelector<HTMLElement>('.box')!;
    this.popup = createPopup({ popup: this.panel!, anchor: box, host: this.el, onOpen: () => (this.open = true), onClose: () => (this.open = false) });
  }

  componentDidRender() {
    const [flag, message] = this.problem();
    this.internals.setFormValue(this.value || null, toState(this, this.value || null));
    setFieldValidity(this, flag ? { [flag]: true } : {}, message, this.input);
    if (this.open) revealInList(this.panel?.querySelector<HTMLElement>('[data-active]'));
  }

  disconnectedCallback() {
    this.popup?.destroy();
  }

  formResetCallback() {
    this.value = this.initialValue;
    this.text = formatTime(this.locale(), this.value);
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = own));
  }

  private locale = () => t(this.el).locale;
  private slots = () => timeSlots(this.min, this.max, this.step);
  private problem = () => timeProblem(this.text, this.locale(), t(this.el), this.required, this.min, this.max);

  private show = () => {
    if (this.readonly || this.isDisabled) return;
    this.active = nearestSlot(this.slots(), parseTime(this.text) ?? '');
    this.popup?.open();
  };

  private onInput = (event: Event) => {
    this.text = (event.target as HTMLInputElement).value;
    this.valueBeforeTyping ??= this.value;
    const value = parseTime(this.text) ?? '';
    if (value === this.value) return;
    byField(this, () => (this.value = value));
    this.crInput.emit(value);
  };

  private onChange = () => {
    afterPress(() => (this.touched = true));
    this.text = settle(this.input, formatTime(this.locale(), parseTime(this.text) ?? '') || this.text);
    if (this.valueBeforeTyping !== undefined && this.valueBeforeTyping !== this.value) this.crChange.emit(this.value);
    this.valueBeforeTyping = undefined;
  };

  private pick = (index: number) => {
    const value = this.slots()[index];
    this.popup?.close();
    this.input?.focus();
    this.touched = true;
    this.text = formatTime(this.locale(), value);
    if (value === this.value) return;
    byField(this, () => (this.value = value));
    this.crInput.emit(value);
    this.crChange.emit(value);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const open = !!this.popup?.isOpen();
    if (event.key === 'ArrowDown' && (!open || event.altKey)) return event.preventDefault(), this.show();
    if (event.key === 'Escape' && open) return event.preventDefault(), this.popup?.close();
    if (event.key === 'Tab' && open) return void this.popup?.close();
    if (event.key === 'Enter') {
      event.preventDefault();
      if (open && this.active >= 0) return this.pick(this.active);
      this.onChange();
      this.internals.form?.requestSubmit();
      return;
    }
    const next = open ? keyMove(event.key, this.slots().map((value) => ({ value, label: value, disabled: false })), this.active) : undefined;
    if (next === undefined) return;
    event.preventDefault();
    this.active = next;
  };

  render() {
    const m = t(this.el);
    const hint = [this.hint, m.time.hint].filter(Boolean).join(' ');
    const error = this.error || (this.touched ? this.problem()[1] : '');
    const options = this.slots().map((value) => ({ value, label: formatTime(this.locale(), value), disabled: false }));
    return (
      <div class="field">
        <FieldHeader id="control" label={this.label} required={this.required} hint={hint} error={error} animation={this.errorAnimation} />
        <TimeBox
          {...{ text: this.text, open: this.open, active: this.active, error, required: this.required, readonly: this.readonly, disabled: this.isDisabled }}
          inputRef={(el) => (this.input = el)}
          describedBy={describedBy({ id: 'control', hint, error })}
          toggleLabel={m.time.choose}
          onInput={this.onInput}
          onChange={this.onChange}
          onKeyDown={this.onKeyDown}
          onToggle={() => (this.popup?.isOpen() ? this.popup.close() : (this.show(), this.input?.focus()))}
        />
        <PopupPanel panelRef={(el) => (this.panel = el)} part="listbox" animation="fade">
          <div class="list" id="listbox" role="listbox" aria-label={m.time.list}>
            <OptionList options={options} visible={options.map((_, index) => index)} selection={[this.value]} multiple={false} active={this.active} open={this.open} onHover={(index) => (this.active = index)} onPick={this.pick} />
          </div>
        </PopupPanel>
      </div>
    );
  }
}
