import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { FieldText, RequiredMark, describedBy } from '../../utils/field';
import { handleInvalid, setFieldValidity, validationMessage } from '../../utils/validation';
import { t } from '../../utils/i18n';

/**
 * Case à cocher.
 * @part label - Le libellé.
 * @part control - La case native.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-checkbox',
  styleUrls: ['../../global/field.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-checkbox.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrCheckbox extends Mixin(fieldProps) {
  @Element() el!: HTMLElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché à côté de la case. */
  @Prop() label!: string;
  /** Valeur envoyée quand la case est cochée. */
  @Prop() value = 'on';
  /** État coché. */
  @Prop({ mutable: true, reflect: true }) checked = false;
  /** État partiellement coché, par exemple pour « tout sélectionner ». */
  @Prop() indeterminate = false;

  /** Émis quand la case change ; detail : l'état coché. */
  @Event() crChange: EventEmitter<boolean>;
  /** Émis à chaque changement fait par la personne, juste avant crChange ; detail : l'état coché. */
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
    if (this.input) this.input.indeterminate = this.indeterminate;
    this.syncForm();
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

  private syncForm() {
    this.internals.setFormValue(this.checked ? this.value : null, toState(this, this.checked));
    if (this.input) setFieldValidity(this, this.input.validity, validationMessage(this.input.validity, 'checkbox', t(this.el)), this.input);
  }

  private onChange = (event: Event) => {
    this.touched = true;
    byField(this, () => (this.checked = (event.target as HTMLInputElement).checked));
    this.syncForm();
    this.crInput.emit(this.checked);
    this.crChange.emit(this.checked);
  };

  render() {
    const id = 'control';
    const error = this.error || (this.touched ? validationMessage(this.input?.validity, 'checkbox', t(this.el)) : '');
    return (
      <div class="field">
        <div class="row error-frame">
          <input
            ref={(el) => (this.input = el)}
            id={id}
            class="box"
            part="control"
            type="checkbox"
            checked={this.checked}
            required={this.required}
            aria-readonly={this.readonly ? 'true' : undefined}
            onClick={(event: Event) => this.readonly && event.preventDefault()}
            disabled={this.isDisabled}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy({ id, hint: this.hint, error })}
            onChange={this.onChange}
          />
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
