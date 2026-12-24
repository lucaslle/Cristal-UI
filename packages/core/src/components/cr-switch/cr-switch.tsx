import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { FieldText, RequiredMark, describedBy } from '../../utils/field';
import { handleInvalid, setFieldValidity } from '../../utils/validation';
import { t } from '../../utils/i18n';

/** Croix quand le contrôle est désactivé (off), coche quand il est activé : mêmes commandes, pour que les traits glissent de l'un à l'autre. */
const marks = {
  off: ['M8 8L16 16', 'M16 8L8 16'],
  on: ['M6.5 12.5L10 16', 'M10 16L17.5 8'],
};

/**
 * Interrupteur : active ou désactive un réglage, avec effet immédiat.
 * La pastille s'étire en glissant, et sa croix se transforme en coche.
 * @part label - Le libellé.
 * @part control - La case native (rôle switch), invisible, posée sur le rail.
 * @part track - Le rail.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-switch',
  styleUrls: ['../../global/field.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-switch.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrSwitch extends Mixin(fieldProps) {
  @Element() el!: HTMLCrSwitchElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché à côté de l'interrupteur. */
  @Prop() label!: string;
  /** Valeur envoyée quand l'interrupteur est activé. */
  @Prop() value = 'on';
  /** État activé. */
  @Prop({ mutable: true, reflect: true }) checked = false;

  /** Émis quand l'interrupteur change ; detail : l'état activé. */
  @Event() crChange: EventEmitter<boolean>;
  /** Émis à chaque changement fait par la personne, juste avant crChange ; detail : l'état activé. */
  @Event() crInput: EventEmitter<boolean>;

  @State() touched = false;

  private input?: HTMLInputElement;
  private initialChecked = false;
  private fromField = false;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.input);
  }

  componentDidRender() {
    this.internals.setFormValue(this.checked ? this.value : null, toState(this, this.checked));
    const missing = this.required && !this.checked;
    setFieldValidity(this, { valueMissing: missing }, missing ? t(this.el).switchOn : '', this.input);
  }

  componentWillLoad() {
    this.initialChecked = this.checked;
  }

  @Watch('checked')
  remember() {
    if (!this.fromField) this.initialChecked = this.checked;
  }

  formResetCallback() {
    this.checked = this.initialChecked;
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.checked = own === 'true'));
  }

  private onChange = (event: Event) => {
    this.touched = true;
    byField(this, () => (this.checked = (event.target as HTMLInputElement).checked));
    this.crInput.emit(this.checked);
    this.crChange.emit(this.checked);
  };

  render() {
    const id = 'control';
    const error = this.error || (this.touched && this.required && !this.checked ? t(this.el).switchOn : '');
    return (
      <div class="field">
        <div class="row error-frame">
          <span class="switch">
            <input
              ref={(el) => (this.input = el)}
              id={id}
              class="input"
              part="control"
              type="checkbox"
              role="switch"
              checked={this.checked}
              required={this.required}
              aria-readonly={this.readonly ? 'true' : undefined}
              onClick={(event: Event) => this.readonly && event.preventDefault()}
              disabled={this.isDisabled}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={describedBy({ id, hint: this.hint, error })}
              onChange={this.onChange}
            />
            <span class="track" part="track" aria-hidden="true">
              <span class="knob">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                  {marks[this.checked ? 'on' : 'off'].map((d) => (
                    <path d={d} />
                  ))}
                </svg>
              </span>
            </span>
          </span>
          <label class="label" htmlFor={id} part="label">
            {this.label}
            <RequiredMark required={this.required} />
          </label>
        </div>
        <FieldText id={id} hint={this.hint} error={error} animation={this.errorAnimation} />
      </div>
    );
  }
}
