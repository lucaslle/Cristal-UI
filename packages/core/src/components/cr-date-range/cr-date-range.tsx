import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { listFromState, restore } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { addMonths, clampDate, dateForKey, datePattern, fromIso, monthDirection, parseDate, toIso, today } from '../../utils/date';
import { type DateRangeValue, pickDay, rangeFormData, rangeProblem } from '../../utils/date-range';
import { RangeBox } from '../../utils/date-range-view';
import { commit, reformat, setRange, textsOf, typeIn } from '../../utils/date-range-typing';
import { RangeCalendar, presetsOf } from '../../utils/date-range-calendar';
import { calendarPopup } from '../../utils/date-field';
import { FieldHeader, describedBy } from '../../utils/field';
import { t } from '../../utils/i18n';
import type { Popup } from '../../utils/popup';
import { handleInvalid, setFieldValidity } from '../../utils/validation';
import { logicalKey } from '../../utils/dir';

/**
 * Plage de dates : début et fin tapés dans le format de la langue (comme cr-date-picker), ou choisis au calendrier,
 * le premier jour puis le dernier, ou d'un raccourci (« 7 derniers jours »…). Envoie name-start et name-end (dates ISO) avec le formulaire.
 * @slot - Raccourcis propres : des éléments option, value="AAAA-MM-JJ/AAAA-MM-JJ" et le libellé en texte.
 * @slot start - Contenu placé dans la bordure, avant les dates.
 * @slot end - Contenu placé dans la bordure, après les dates.
 * @part label - Le libellé.
 * @part control - Les deux saisies ; start et end les distinguent.
 * @part button - Le bouton qui ouvre le calendrier.
 * @part calendar - Le calendrier.
 * @part presets - La liste des raccourcis.
 * @part preset - Un raccourci.
 * @part hint - Le format attendu.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-date-range',
  styleUrls: ['../../global/dir.css', '../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/popup.css', '../../global/popup-animations.css', '../../global/popup-keyframes.css', '../../global/field-error.css', '../../global/field-error-motion.css', '../cr-date-picker/cr-date-picker.css', '../cr-date-picker/date-picker-calendar.css', 'cr-date-range.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrDateRange extends Mixin(fieldProps) {
  @Element() el!: HTMLCrDateRangeElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus des deux dates (obligatoire). */
  @Prop() label!: string;
  /** Date de début, au format ISO AAAA-MM-JJ ; chaîne vide sans date. */
  @Prop({ mutable: true }) start = '';
  /** Date de fin, au format ISO AAAA-MM-JJ ; chaîne vide sans date. */
  @Prop({ mutable: true }) end = '';
  /** Première date possible, au format ISO AAAA-MM-JJ. */
  @Prop() min?: string;
  /** Dernière date possible, au format ISO AAAA-MM-JJ. */
  @Prop() max?: string;
  /** Raccourcis prêts à l'emploi, séparés par des espaces : today, last-7-days, last-30-days, this-month, last-month. */
  @Prop() presets?: string;

  /** Émis quand la période change (choix au calendrier, ou champ quitté après saisie) ; detail : { start, end } en ISO. */
  @Event() crChange: EventEmitter<DateRangeValue>;
  /** Émis quand la période change en cours de saisie ou au calendrier ; detail : { start, end } en ISO (vides si non reconnues). */
  @Event() crInput: EventEmitter<DateRangeValue>;

  @State() texts: DateRangeValue = { start: '', end: '' };
  @State() open = false;
  @State() focused = today();
  @State() direction?: 'next' | 'prev';
  @State() hover?: Date;
  @State() touched = false;

  inputs: Partial<Record<keyof DateRangeValue, HTMLInputElement>> = {};
  private toggle?: HTMLButtonElement;
  private panel?: HTMLElement;
  private popup?: Popup;
  private initial: DateRangeValue = { start: '', end: '' };
  private fromField = false;
  before?: DateRangeValue;
  private focusDay = false;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.inputs[this.problem()?.target ?? 'start']);
  }

  // Une date posée de l'extérieur réécrit sa saisie ; celle qui vient de la saisie la laisse telle quelle.
  @Watch('start')
  @Watch('end')
  valueChanged() {
    if (!this.fromField) this.initial = this.value();
    const formatted = this.textsOf(this.value());
    const keep = (side: keyof DateRangeValue) => toIso(parseDate(this.locale(), this.texts[side])) === this[side];
    this.texts = { start: keep('start') ? this.texts.start : formatted.start, end: keep('end') ? this.texts.end : formatted.end };
  }

  componentWillLoad() {
    this.initial = this.value();
    this.texts = this.textsOf(this.value());
  }

  componentDidLoad() {
    this.popup = calendarPopup(this.el, this.panel!, this.toggle, () => ((this.open = false), (this.hover = undefined)));
  }

  componentDidRender() {
    const problem = this.problem();
    this.internals.setFormValue(rangeFormData(this.name, this.value()), JSON.stringify([this.start, this.end]));
    setFieldValidity(this, problem ? { [problem.flag]: true } : {}, problem?.message ?? '', this.inputs[problem?.target ?? 'start']);
    if (this.open && !this.popup?.isOpen()) {
      this.popup?.open();
      this.focusDay = true;
    }
    if (this.focusDay) this.panel?.querySelector<HTMLElement>('.day[tabindex="0"]')?.focus();
    this.focusDay = false;
  }

  disconnectedCallback() {
    this.popup?.destroy();
  }

  formResetCallback() {
    ({ start: this.start, end: this.end } = this.initial);
    this.texts = this.textsOf(this.initial);
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    const [start = '', end = ''] = listFromState(state) ?? [];
    restore(this, () => ((this.start = start), (this.end = end)));
  }

  locale = () => t(this.el).locale;
  private textsOf = (value: DateRangeValue) => textsOf(this.locale(), value);
  private bounds = () => [fromIso(this.min), fromIso(this.max)] as const;
  private problem = () => rangeProblem(this.texts.start, this.texts.end, this.locale(), t(this.el), this.required, ...this.bounds());
  private value = (): DateRangeValue => ({ start: this.start, end: this.end });

  private show = () => {
    this.focused = clampDate(fromIso(this.start) ?? today(), ...this.bounds());
    this.direction = undefined;
    this.open = true;
  };

  private move(date: Date) {
    const next = clampDate(date, ...this.bounds());
    this.direction = monthDirection(this.focused, next) ?? this.direction;
    this.focused = next;
  }

  private pick = (date: Date) => {
    const next = pickDay({ start: fromIso(this.start), end: fromIso(this.end) }, date);
    setRange(this, { start: toIso(next.start), end: toIso(next.end) });
    this.focused = date;
    if (next.done) this.popup?.close();
    else this.focusDay = true;
  };

  private onGridKeyDown = (event: KeyboardEvent) => {
    // Entrée et Espace choisissent le jour focalisé de l'état, même si le rendu qui déplace le focus n'a pas encore eu lieu.
    if (event.key === 'Enter' || event.key === ' ') return event.preventDefault(), this.pick(this.focused);
    const target = dateForKey(logicalKey(event.key, this.el), this.focused, event.shiftKey, t(this.el).firstDay);
    if (!target) return;
    event.preventDefault();
    this.move(target);
    this.focusDay = true;
  };

  render() {
    const m = t(this.el);
    const locale = this.locale();
    const [min, max] = this.bounds();
    const hint = [this.hint, m.dateHint(datePattern(locale, m.dateLetters))].filter(Boolean).join(' ');
    const problem = this.touched ? this.problem() : undefined;
    const error = this.error || problem?.message || '';
    return (
      <div class="field">
        <FieldHeader id="control" labelId="label" label={this.label} required={this.required} hint={hint} error={error} animation={this.errorAnimation} />
        <RangeBox
          {...{ m, texts: this.texts, required: this.required, readonly: this.readonly, disabled: this.isDisabled, open: this.open }}
          invalid={this.error ? 'start' : problem?.target}
          inputRef={(side, el) => (this.inputs[side] = el)}
          toggleRef={(el) => (this.toggle = el)}
          describedBy={describedBy({ id: 'control', hint, error })}
          onInput={(side, event) => typeIn(this, side, (event.target as HTMLInputElement).value)}
          onChange={() => reformat(this)}
          onLeave={() => commit(this)}
          onEnter={() => (commit(this), this.internals.form?.requestSubmit())}
          onToggle={() => (this.popup?.isOpen() ? this.popup.close() : this.show())}
        />
        <RangeCalendar
          {...{ focused: this.focused, min, max, locale, m, direction: this.direction, toggle: this.toggle, label: m.range.choose, hover: this.hover }}
          range={{ start: fromIso(this.start), end: fromIso(this.end) }}
          presets={presetsOf(this.el, this.presets, m, today())}
          panelRef={(el) => (this.panel = el)}
          onClose={() => this.popup?.close()}
          onMonth={(step) => this.move(addMonths(this.focused, step))}
          onPick={this.pick}
          onPreset={([start, end]) => (setRange(this, { start: toIso(start), end: toIso(end) }), this.popup?.close())}
          onHover={(date) => (this.hover = date)}
          onGridKeyDown={this.onGridKeyDown}
        />
      </div>
    );
  }
}
