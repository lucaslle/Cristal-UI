import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { Affix, FieldHeader, describedBy } from '../../utils/field';
import { watchAffixes } from '../../utils/affix';
import { afterPress, handleInvalid, setFieldValidity, validationMessage } from '../../utils/validation';
import { t } from '../../utils/i18n';

/**
 * Zone de texte sur plusieurs lignes qui grandit d'une ligne à la fois, avec un léger rebond.
 * @slot start - Contenu placé dans la bordure, en haut à gauche, avant le texte (icône…).
 * @slot end - Contenu placé en bas à droite du champ (bouton d'envoi…).
 * @part label - Le libellé.
 * @part control - La zone de texte.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-textarea',
  styleUrls: ['../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-textarea.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrTextarea extends Mixin(fieldProps) {
  @Element() el!: HTMLElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus du champ. */
  @Prop() label!: string;
  /** Texte saisi. */
  @Prop({ mutable: true }) value = '';
  /** Nombre de lignes au départ. */
  @Prop() rows = 1;
  /** Nombre de lignes au-delà duquel le champ défile au lieu de grandir. */
  @Prop() maxRows = 8;
  /** Texte indicatif affiché quand le champ est vide. */
  @Prop() placeholder?: string;

  /** Émis à chaque frappe ; detail : le texte. */
  @Event() crInput: EventEmitter<string>;
  /** Émis quand le champ perd le focus après modification ; detail : le texte. */
  @Event() crChange: EventEmitter<string>;

  @State() lines = 1;
  @State() touched = false;
  @State() hasEnd = false;

  private textarea?: HTMLTextAreaElement;
  private mirror?: HTMLElement;
  private initialValue = '';
  private fromField = false;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.textarea);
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
    if (this.textarea) this.textarea.value = this.initialValue;
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = own));
  }

  componentDidRender() {
    this.internals.setFormValue(this.value, toState(this, this.value));
    if (this.textarea) setFieldValidity(this, this.textarea.validity, validationMessage(this.textarea.validity, 'text', t(this.el)), this.textarea);
    this.measure();
  }

  /** Compte les lignes avec une copie invisible du texte, à la même largeur. */
  private measure() {
    if (!this.mirror) return;
    const style = getComputedStyle(this.mirror);
    const lines = Math.round((this.mirror.scrollHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / (parseFloat(style.lineHeight) || 24));
    const next = Math.max(this.rows, Math.min(this.maxRows, lines));
    if (next !== this.lines) this.lines = next;
  }

  private onInput = (event: Event) => {
    byField(this, () => (this.value = (event.target as HTMLTextAreaElement).value));
    this.crInput.emit(this.value);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) this.internals.form?.requestSubmit();
  };

  render() {
    const id = 'control';
    const error = this.error || (this.touched ? validationMessage(this.textarea?.validity, 'text', t(this.el)) : '');
    return (
      <div class="field">
        <FieldHeader id={id} label={this.label} required={this.required} hint={this.hint} error={error} animation={this.errorAnimation} />
        <div class={{ grow: true, 'error-frame': true, affixed: true, 'has-end': this.hasEnd }} style={{ '--lines': `${Math.max(this.lines, this.rows)}` }} ref={watchAffixes}>
          <Affix side="start" />
          <div ref={(el) => (this.mirror = el)} class="mirror" aria-hidden="true">
            {`${this.value} `}
          </div>
          <textarea
            ref={(el) => (this.textarea = el)}
            id={id}
            class="control"
            part="control"
            name={this.name}
            value={this.value}
            placeholder={this.placeholder}
            required={this.required}
            readOnly={this.readonly}
            disabled={this.isDisabled}
            rows={this.rows}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy({ id, hint: this.hint, error })}
            onInput={this.onInput}
            onKeyDown={this.onKeyDown}
            onChange={() => {
              afterPress(() => (this.touched = true));
              this.crChange.emit(this.value);
            }}
          />
          <span class="end" data-affix="end">
            <slot name="end" onSlotchange={(event) => (this.hasEnd = (event.target as HTMLSlotElement).assignedElements().length > 0)} />
          </span>
        </div>
      </div>
    );
  }
}
