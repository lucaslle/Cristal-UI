import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { Affix, FieldHeader, describedBy } from '../../utils/field';
import { watchAffixes } from '../../utils/affix';
import { Ghost, StrengthMeter, completionFor } from '../../utils/input-extras';
import { afterPress, handleInvalid, kindOf, setFieldValidity, validationMessage } from '../../utils/validation';
import { t } from '../../utils/i18n';
import { logicalKey } from '../../utils/dir';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';

/**
 * Champ de saisie de texte.
 * @slot start - Contenu placé dans la bordure, avant la valeur (icône, unité…).
 * @slot end - Contenu placé dans la bordure, après la valeur (unité, bouton…).
 * @part label - Le libellé.
 * @part control - Le champ natif.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-input',
  styleUrls: ['../../global/dir.css', '../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-input.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrInput extends Mixin(fieldProps) {
  @Element() el!: HTMLElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus du champ. */
  @Prop() label!: string;
  /** Valeur du champ. */
  @Prop({ mutable: true }) value = '';
  /** Type de saisie. */
  @Prop() type: InputType = 'text';
  /** Texte indicatif affiché quand le champ est vide. */
  @Prop() placeholder?: string;
  /** Indication de remplissage automatique du navigateur. */
  @Prop() autocomplete?: string;
  /** Affiche une jauge de sécurité sous le champ (pour type="password"). */
  @Prop() strength = false;
  /** Suggestions : la suite de la première qui prolonge la saisie s'affiche en gris ; flèche droite ou clic pour l'accepter. */
  @Prop() completions?: string[];

  /** Émis à chaque frappe ; detail : la valeur. */
  @Event() crInput: EventEmitter<string>;
  /** Émis quand le champ perd le focus après modification ; detail : la valeur. */
  @Event() crChange: EventEmitter<string>;

  @State() touched = false;
  @State() focused = false;
  @State() filled = false;

  private input?: HTMLInputElement;
  private initialValue = '';
  private fromField = false;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.input);
  }

  componentDidRender() {
    this.syncForm();
  }

  componentWillLoad() {
    this.initialValue = this.value;
  }

  @Watch('value')
  remember() {
    if (!this.fromField) this.initialValue = this.value;
  }

  formResetCallback() {
    this.value = this.initialValue;
    if (this.input) this.input.value = this.initialValue;
    this.filled = false;
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = own));
  }

  private syncForm() {
    this.internals.setFormValue(this.value, this.type === 'password' ? null : toState(this, this.value));
    if (this.input) setFieldValidity(this, this.input.validity, validationMessage(this.input.validity, kindOf(this.type), t(this.el)), this.input);
  }

  private onInput = (event: Event) => {
    byField(this, () => (this.value = (event.target as HTMLInputElement).value));
    this.syncForm();
    this.crInput.emit(this.value);
  };

  private accept = () => {
    const completion = completionFor(this.value, this.completions);
    if (!completion) return;
    byField(this, () => (this.value = completion));
    this.filled = true;
    this.crInput.emit(this.value);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const input = event.target as HTMLInputElement;
    // selectionStart vaut null pour type="email" : la position du curseur n'est alors pas connue.
    const atEnd = input.selectionStart === null || input.selectionStart === input.value.length;
    if (logicalKey(event.key, input) === 'ArrowRight' && atEnd && completionFor(this.value, this.completions)) {
      event.preventDefault();
      this.accept();
    }
    if (event.key === 'Enter') this.internals.form?.requestSubmit();
  };

  render() {
    const id = 'control';
    const error = this.error || (this.touched ? validationMessage(this.input?.validity, kindOf(this.type), t(this.el)) : '');
    const completion = this.focused ? completionFor(this.value, this.completions) : undefined;
    const extra = [this.strength && `${id}-strength`, completion && `${id}-completion`, this.filled && `${id}-filled`].filter(Boolean).join(' ');
    const described = [describedBy({ id, hint: this.hint, error }), extra].filter(Boolean).join(' ') || undefined;
    return (
      <div class="field">
        <FieldHeader id={id} label={this.label} required={this.required} hint={this.hint} error={error} animation={this.errorAnimation} />
        <div class="box error-frame affixed" ref={watchAffixes}>
        <Affix side="start" />
        <Ghost value={this.value} completion={completion} onAccept={this.accept} />
        <input
          ref={(el) => (this.input = el)}
          id={id}
          part="control"
          type={this.type}
          name={this.name}
          value={this.value}
          placeholder={this.placeholder}
          autocomplete={this.autocomplete}
          required={this.required}
          readOnly={this.readonly}
          disabled={this.isDisabled}
          aria-invalid={error ? 'true' : undefined}
          class={{ control: true, flash: this.filled }}
          aria-autocomplete={this.completions ? 'inline' : undefined}
          aria-describedby={described}
          onFocus={() => (this.focused = true)}
          onBlur={() => (this.focused = false)}
          onInput={(event) => ((this.filled = false), this.onInput(event))}
          onChange={() => {
            afterPress(() => (this.touched = true));
            this.crChange.emit(this.value);
          }}
          onKeyDown={this.onKeyDown}
        />
        <Affix side="end" />
        </div>
        {completion && <span id={`${id}-completion`} class="sr-only">{t(this.el).suggestion(completion)}</span>}
        {this.filled && <span id={`${id}-filled`} class="filled-hint">{t(this.el).filled}</span>}
        {this.strength && <StrengthMeter id={`${id}-strength`} password={this.value} m={t(this.el)} />}
      </div>
    );
  }
}
