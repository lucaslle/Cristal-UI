import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { calendarField } from '../../utils/calendar-field';
import { CalendarPanel } from '../../utils/calendar-view';
import { datePattern, dateProblem, formatDate, formatLong, fromIso, parseDate, toIso } from '../../utils/date';
import { DateBox, settle } from '../../utils/date-field';
import { FieldHeader, describedBy } from '../../utils/field';
import { t } from '../../utils/i18n';
import { afterPress, handleInvalid, setFieldValidity } from '../../utils/validation';

/**
 * Champ de date : saisie au clavier dans le format de la langue (JJ/MM/AAAA en français, MM/DD/YYYY en anglais),
 * ou choix dans un calendrier ouvert par le bouton voisin. Le calendrier suit le motif Date Picker Dialog de l'APG ;
 * les mois glissent du côté de la navigation et le jour choisi s'affiche avec un petit rebond.
 * @slot start - Contenu placé dans la bordure, avant la valeur (icône, unité…).
 * @slot end - Contenu placé dans la bordure, après la valeur (unité, bouton…).
 * @part label - Le libellé.
 * @part control - Le champ de saisie.
 * @part button - Le bouton qui ouvre le calendrier.
 * @part calendar - Le calendrier.
 * @part hint - Le format attendu.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-date-picker',
  styleUrls: ['../../global/dir.css', '../../global/dir-icon.css', '../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/popup.css', '../../global/popup-animations.css', '../../global/popup-keyframes.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-date-picker.css', 'date-picker-calendar.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrDatePicker extends Mixin(fieldProps, calendarField) {
  @Element() el!: HTMLCrDatePickerElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus du champ (obligatoire). */
  @Prop() label!: string;
  /** Date choisie, au format ISO AAAA-MM-JJ ; chaîne vide sans date. */
  @Prop({ mutable: true }) value = '';
  /** Première date possible, au format ISO AAAA-MM-JJ. */
  @Prop() min?: string;
  /** Dernière date possible, au format ISO AAAA-MM-JJ. */
  @Prop() max?: string;

  /** Émis quand la date change (choix dans le calendrier, ou champ quitté après saisie) ; detail : la date ISO, ou une chaîne vide. */
  @Event() crChange: EventEmitter<string>;
  /** Émis quand la date change en cours de saisie ou au choix dans le calendrier ; detail : la date ISO (AAAA-MM-JJ), vide si elle n'est pas reconnue. */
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

  // Une valeur posée de l'extérieur réécrit le champ ; celle qui vient de la saisie le laisse tel quel.
  @Watch('value')
  valueChanged(next: string) {
    if (!this.fromField) this.initialValue = next;
    if (toIso(parseDate(this.locale(), this.text)) !== next) this.text = formatDate(this.locale(), fromIso(next));
  }

  componentWillLoad() {
    this.initialValue = this.value;
    this.text = formatDate(this.locale(), fromIso(this.value));
  }

  componentDidLoad() {
    this.createCalendar();
  }

  componentDidRender() {
    const [flag, message] = this.problem();
    this.internals.setFormValue(this.value || null, toState(this, this.value || null));
    setFieldValidity(this, flag ? { [flag]: true } : {}, message, this.input);
    this.calendarRendered();
  }

  disconnectedCallback() {
    this.destroyCalendar();
  }

  formResetCallback() {
    this.value = this.initialValue;
    this.text = formatDate(this.locale(), fromIso(this.value));
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = own));
  }

  private locale = () => t(this.el).locale;
  bounds = () => [fromIso(this.min), fromIso(this.max)] as const;
  private problem = () => dateProblem(this.text, this.locale(), t(this.el), this.required, ...this.bounds(), this.unavailableTest());

  private onInput = (event: Event) => {
    this.text = (event.target as HTMLInputElement).value;
    this.valueBeforeTyping ??= this.value;
    const value = toIso(parseDate(this.locale(), this.text));
    if (value === this.value) return;
    byField(this, () => (this.value = value));
    this.crInput.emit(value);
  };

  private onChange = () => {
    afterPress(() => (this.touched = true));
    this.text = settle(this.input, formatDate(this.locale(), parseDate(this.locale(), this.text)) || this.text);
    if (this.valueBeforeTyping !== undefined && this.valueBeforeTyping !== this.value) this.crChange.emit(this.value);
    this.valueBeforeTyping = undefined;
  };

  pick = (date: Date) => {
    this.text = formatDate(this.locale(), date);
    this.touched = true;
    if (toIso(date) !== this.value) {
      byField(this, () => (this.value = toIso(date)));
      this.crInput.emit(this.value);
      this.crChange.emit(this.value);
    }
    // Le calendrier attend la fin du rebond du jour choisi avant de se refermer (délai dans le CSS).
    this.panel!.dataset.picked = '';
    this.popup?.close();
  };

  render() {
    const m = t(this.el);
    const locale = this.locale();
    // L'aide de l'utilisateur passe avant le format attendu, qui reste toujours indiqué.
    const hint = [this.hint, m.dateHint(datePattern(locale, m.dateLetters))].filter(Boolean).join(' ');
    const error = this.error || (this.touched ? this.problem()[1] : '');
    const selected = fromIso(this.value);
    return (
      <div class="field">
        <FieldHeader id="control" label={this.label} required={this.required} hint={hint} error={error} animation={this.errorAnimation} />
        <DateBox
          {...{ text: this.text, required: this.required, readonly: this.readonly, disabled: this.isDisabled, open: this.open, error }}
          inputRef={(el) => (this.input = el)}
          toggleRef={(el) => (this.toggle = el)}
          describedBy={describedBy({ id: 'control', hint, error })}
          toggleLabel={selected ? m.dateChange(formatLong(locale, selected)) : m.dateChoose}
          onInput={this.onInput}
          onChange={this.onChange}
          onEnter={() => (this.onChange(), this.internals.form?.requestSubmit())}
          onToggle={() => this.toggleCalendar(selected)}
        />
        <CalendarPanel
          {...this.calendar}
          {...this.calendarView()}
          {...{ selected, unavailable: this.unavailableTest(), locale, m, toggle: this.toggle }}
          panelRef={(el) => (this.panel = el)}
          onClose={() => this.popup?.close()}
          onMonth={this.onMonth}
          onPick={this.pick}
          onGridKeyDown={this.onGridKeyDown}
        />
      </div>
    );
  }
}
