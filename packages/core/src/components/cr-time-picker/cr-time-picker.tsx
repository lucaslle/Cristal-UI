import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { FieldHeader, describedBy } from '../../utils/field';
import { t } from '../../utils/i18n';
import { formatTime, parseTime, timeProblem, timeSlots } from '../../utils/time';
import { timeListField } from '../../utils/time-list-field';
import { TimeBox, TimeList } from '../../utils/time-view';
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
export class CrTimePicker extends Mixin(fieldProps, timeListField) {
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
  @State() touched = false;

  private input?: HTMLInputElement;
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
    this.createList();
  }

  componentDidRender() {
    const [flag, message] = this.problem();
    this.internals.setFormValue(this.value || null, toState(this, this.value || null));
    setFieldValidity(this, flag ? { [flag]: true } : {}, message, this.input);
    this.listRendered();
  }

  disconnectedCallback() {
    this.list?.destroy();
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
  timeText = () => this.text;
  timeInput = () => this.input;
  slots = () => timeSlots(this.min, this.max, this.step);
  private problem = () => timeProblem(this.text, this.locale(), t(this.el), this.required, this.min, this.max);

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

  submit = () => {
    this.onChange();
    this.internals.form?.requestSubmit();
  };

  pickSlot = (value: string) => {
    this.touched = true;
    this.text = formatTime(this.locale(), value);
    if (value === this.value) return;
    byField(this, () => (this.value = value));
    this.crInput.emit(value);
    this.crChange.emit(value);
  };

  render() {
    const m = t(this.el);
    const hint = [this.hint, m.time.hint].filter(Boolean).join(' ');
    const error = this.error || (this.touched ? this.problem()[1] : '');
    return (
      <div class="field">
        <FieldHeader id="control" label={this.label} required={this.required} hint={hint} error={error} animation={this.errorAnimation} />
        <TimeBox
          {...{ text: this.text, open: this.listOpen, active: this.active, error, required: this.required, readonly: this.readonly, disabled: this.isDisabled }}
          inputRef={(el) => (this.input = el)}
          describedBy={describedBy({ id: 'control', hint, error })}
          toggleLabel={m.time.choose}
          onInput={this.onInput}
          onChange={this.onChange}
          onKeyDown={this.onTimeKeyDown}
          onToggle={this.toggleList}
        />
        <TimeList {...{ m, slots: this.slots(), value: this.value, active: this.active, open: this.listOpen }} panelRef={(el) => (this.listPanel = el)} onHover={(index) => (this.active = index)} onPick={this.pickTime} />
      </div>
    );
  }
}
