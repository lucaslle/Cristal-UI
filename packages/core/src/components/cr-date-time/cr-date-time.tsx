import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { calendarField } from '../../utils/calendar-field';
import { CalendarPanel } from '../../utils/calendar-view';
import { datePattern, formatDate, formatLong, fromIso, toIso } from '../../utils/date';
import { type Moment, daySlots, momentProblem, noSlot, splitMoment } from '../../utils/date-time';
import { chooseMoment, commitMoment, reformatMoment, textsOf, typeMoment, typedDay, typedMoment } from '../../utils/date-time-typing';
import { MomentBoxes } from '../../utils/date-time-view';
import { restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { FieldHeader, describedBy } from '../../utils/field';
import { t } from '../../utils/i18n';
import { formatTime, parseTime } from '../../utils/time';
import { timeListField } from '../../utils/time-list-field';
import { TimeList } from '../../utils/time-view';
import { afterPress, handleInvalid, setFieldValidity } from '../../utils/validation';

/**
 * Date et heure sous un seul libellé, envoyées en une seule valeur sans fuseau horaire (2027-01-12T14:30). La date se tape
 * ou se choisit comme dans cr-date-picker, l'heure comme dans cr-time-picker ; seuls les horaires possibles ce jour-là sont proposés.
 * @slot start - Contenu placé dans la bordure, avant la date.
 * @slot end - Contenu placé dans la bordure, après l'heure.
 * @part label - Le libellé.
 * @part control - Les deux saisies ; date et time les distinguent.
 * @part button - Les deux boutons, qui ouvrent le calendrier et la liste.
 * @part calendar - Le calendrier.
 * @part listbox - La liste des horaires.
 * @part option - Un horaire.
 * @part hint - Le format attendu.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-date-time',
  styleUrls: ['../../global/dir.css', '../../global/dir-icon.css', '../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/popup.css', '../../global/popup-animations.css', '../../global/popup-keyframes.css', '../../global/field-error.css', '../../global/field-error-motion.css', '../cr-date-picker/cr-date-picker.css', '../cr-date-picker/date-picker-calendar.css', 'cr-date-time.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrDateTime extends Mixin(fieldProps, calendarField, timeListField) {
  @Element() el!: HTMLCrDateTimeElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus des deux saisies (obligatoire). */
  @Prop() label!: string;
  /** Moment choisi, AAAA-MM-JJTHH:MM sur 24 heures, sans fuseau ; chaîne vide tant que la date ou l'heure manque. */
  @Prop({ mutable: true }) value = '';
  /** Premier moment possible, AAAA-MM-JJTHH:MM, ou AAAA-MM-JJ pour la journée entière. */
  @Prop() min?: string;
  /** Dernier moment possible, AAAA-MM-JJTHH:MM, ou AAAA-MM-JJ pour la journée entière. */
  @Prop() max?: string;
  /** Première heure possible chaque jour, HH:MM. */
  @Prop() minTime?: string;
  /** Dernière heure possible chaque jour, HH:MM. */
  @Prop() maxTime?: string;
  /** Intervalle, en minutes, entre deux horaires proposés ; une heure tapée hors intervalle reste acceptée. */
  @Prop() step = 30;

  /** Émis quand le moment change (choix au calendrier ou dans la liste, champ quitté après saisie) ; detail : AAAA-MM-JJTHH:MM, ou une chaîne vide. */
  @Event() crChange: EventEmitter<string>;
  /** Émis quand le moment change en cours de saisie ou au choix ; detail : AAAA-MM-JJTHH:MM, vide s'il n'est pas complet. */
  @Event() crInput: EventEmitter<string>;

  @State() texts: Moment = { date: '', time: '' };
  @State() touched = false;

  inputs: Partial<Record<keyof Moment, HTMLInputElement>> = {};
  private initialValue = '';
  private fromField = false;
  before?: string;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.inputs[this.problem()?.target ?? 'date']);
  }

  // Le champ n'est quitté qu'avec ses deux saisies, son calendrier et sa liste : passer de la date à l'heure ne réclame pas l'heure.
  @Listen('focusout')
  onLeave(event: FocusEvent) {
    if (this.open || this.el.contains(event.relatedTarget as Node | null)) return;
    void this.list?.close();
    commitMoment(this);
    afterPress(() => (this.touched = true));
  }

  @Watch('value')
  valueChanged(next: string) {
    if (!this.fromField) this.initialValue = next;
    if (typedMoment(this) !== next) this.texts = textsOf(this.locale(), next);
  }

  componentWillLoad() {
    this.initialValue = this.value;
    this.texts = textsOf(this.locale(), this.value);
  }

  componentDidLoad() {
    this.createCalendar();
    this.createList();
  }

  componentDidRender() {
    this.sync();
    this.calendarRendered();
    this.listRendered();
  }

  disconnectedCallback() {
    this.destroyCalendar();
    this.list?.destroy();
  }

  formResetCallback() {
    this.value = this.initialValue;
    this.texts = textsOf(this.locale(), this.value);
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = own));
  }

  locale = () => t(this.el).locale;
  bounds = () => [fromIso(splitMoment(this.min).date), fromIso(splitMoment(this.max).date)] as const;
  timeText = () => this.texts.time;
  timeInput = () => this.inputs.time;
  slots = () => daySlots(typedDay(this), this);
  private problem = () => momentProblem(this.texts, t(this.el), this.required, this, this.unavailableTest());

  /** Un jour sans aucun horaire possible ne se choisit pas non plus. */
  unavailableTest() {
    const off = super.unavailableTest();
    return (day: Date) => off(day) || noSlot(toIso(day), this);
  }

  private sync() {
    const problem = this.problem();
    this.internals.setFormValue(this.value || null, toState(this, this.value || null));
    setFieldValidity(this, problem ? { [problem.flag]: true } : {}, problem?.message ?? '', this.inputs[problem?.target ?? 'date']);
  }

  submit = () => {
    reformatMoment(this);
    commitMoment(this);
    // Entrée peut suivre la dernière frappe avant le rendu : le formulaire ne doit pas partir avec l'ancienne valeur.
    this.sync();
    this.internals.form?.requestSubmit();
  };

  pick = (day: Date) => {
    chooseMoment(this, 'date', formatDate(this.locale(), day));
    this.panel!.dataset.picked = '';
    this.popup?.close();
  };

  pickSlot = (slot: string) => chooseMoment(this, 'time', formatTime(this.locale(), slot));

  render() {
    const m = t(this.el);
    const hint = [this.hint, m.dateHint(`${datePattern(m.locale, m.dateLetters)} ${m.dateTime.timePattern}`)].filter(Boolean).join(' ');
    const problem = this.touched ? this.problem() : undefined;
    const error = this.error || problem?.message || '';
    const selected = fromIso(typedDay(this));
    return (
      <div class="field">
        <FieldHeader id="control" labelId="label" label={this.label} required={this.required} hint={hint} error={error} animation={this.errorAnimation} />
        <MomentBoxes
          {...{ m, texts: this.texts, required: this.required, readonly: this.readonly, disabled: this.isDisabled, open: this.open, listOpen: this.listOpen, active: this.active }}
          invalid={this.error ? 'date' : problem?.target}
          describedBy={describedBy({ id: 'control', hint, error })}
          dateLabel={selected ? m.dateChange(formatLong(m.locale, selected)) : m.dateChoose}
          inputRef={(side, el) => (this.inputs[side] = el)}
          toggleRef={(el) => (this.toggle = el)}
          onInput={(side, text) => typeMoment(this, side, text)}
          onChange={() => reformatMoment(this)}
          onEnter={this.submit}
          onTimeKeyDown={this.onTimeKeyDown}
          onCalendar={() => this.toggleCalendar(selected)}
          onList={this.toggleList}
          onDateFocus={() => void this.list?.close()}
        />
        <CalendarPanel
          {...this.calendar}
          {...this.calendarView()}
          {...{ selected, unavailable: this.unavailableTest(), locale: m.locale, m, toggle: this.toggle }}
          panelRef={(el) => (this.panel = el)}
          onClose={() => this.popup?.close()}
          onMonth={this.onMonth}
          onPick={this.pick}
          onGridKeyDown={this.onGridKeyDown}
        />
        <TimeList
          {...{ m, slots: this.slots(), value: parseTime(this.texts.time) ?? '', active: this.active, open: this.listOpen }}
          panelRef={(el) => (this.listPanel = el)}
          onHover={(index) => (this.active = index)}
          onPick={this.pickTime}
        />
      </div>
    );
  }
}
