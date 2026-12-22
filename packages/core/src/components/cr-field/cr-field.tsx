import { Component, Element, Mixin, Prop, State, h } from '@stencil/core';
import { fieldProps } from '../../utils/field-props';
import { FieldText, RequiredMark } from '../../utils/field';
import { controlOf, ensureTexts, isNative, linkControl } from '../../utils/field-control';
import { t } from '../../utils/i18n';
import { afterPress, handleInvalid, kindOf, missingMessage, validationMessage } from '../../utils/validation';

let instances = 0;

/**
 * Champ générique : pose le libellé, l'aide, l'erreur et la marque obligatoire des champs Cristal autour d'un contrôle
 * natif ou d'une autre bibliothèque, placé directement à l'intérieur. Le libellé devient le nom du contrôle, l'aide et
 * l'erreur sa description. Un contrôle natif suit la validation de Cristal ; pour un autre contrôle, seule l'erreur posée
 * par le code s'applique.
 * @slot - Le contrôle habillé (premier enfant direct).
 * @part label - Le libellé.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-field',
  styleUrls: ['../../global/field.css', '../../global/field-text.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-field.css'],
  shadow: true,
})
export class CrField extends Mixin(fieldProps) {
  @Element() el!: HTMLElement;

  /** Libellé du contrôle, et son nom pour les lecteurs d'écran (obligatoire). */
  @Prop() label!: string;

  @State() touched = false;
  @State() message = '';

  private id = `cr-field-${++instances}`;
  private control?: HTMLElement;
  private rendered = false;

  connectedCallback() {
    // Retiré puis remis dans la page (déplacé, remonté par un framework) : les textes référencés reviennent.
    if (this.rendered) this.sync();
    this.el.addEventListener('invalid', this.onInvalid, true);
    this.el.addEventListener('change', this.onEdit, true);
    this.el.addEventListener('input', this.onEdit, true);
  }

  disconnectedCallback() {
    this.el.removeEventListener('invalid', this.onInvalid, true);
    this.el.removeEventListener('change', this.onEdit, true);
    this.el.removeEventListener('input', this.onEdit, true);
    document.getElementById(this.id)?.remove();
  }

  componentDidRender() {
    this.rendered = true;
    this.sync();
  }

  /** Message automatique d'un contrôle natif, dans la langue de la page. */
  private automatic() {
    const control = this.control;
    if (!control || !isNative(control) || !this.touched || control.validity.customError) return '';
    const kind = control instanceof HTMLSelectElement ? 'select' : control.type === 'checkbox' ? 'checkbox' : kindOf(control.type);
    return control.validity.valueMissing ? missingMessage(kind, t(this.el)) : validationMessage(control.validity, kind, t(this.el));
  }

  /** Message affiché : l'erreur posée par le code, sinon celui de la validation (lecture seule). */
  get validationMessage() {
    return this.isDisabled || this.readonly ? '' : this.error || this.message;
  }

  private sync() {
    this.control = controlOf(this.el);
    const texts = ensureTexts(this.id);
    const shown = this.validationMessage;
    texts.label.textContent = this.label;
    texts.hint.textContent = this.hint ?? '';
    texts.error.textContent = shown;
    if (this.control) linkControl(this.control, { id: this.id, hint: this.hint, shown, error: this.error, required: this.required, disabled: this.isDisabled, readonly: this.readonly });
  }

  private onInvalid = (event: Event) => {
    if (event.target !== this.control) return;
    this.touched = true;
    this.message = this.automatic();
    handleInvalid(event, this.el, this.control, this.control);
  };

  // Le message apparaît après une modification (change) puis suit la saisie, comme sur les champs Cristal.
  private onEdit = (event: Event) => {
    if (event.target !== this.control) return;
    this.message = this.automatic();
    if (event.type === 'change') afterPress(() => ((this.touched = true), (this.message = this.automatic())));
  };

  render() {
    return (
      <div class="field">
        <span class="label" part="label" onClick={() => this.control?.focus()}>
          {this.label}
          <RequiredMark required={this.required} />
        </span>
        <FieldText id="text" hint={this.hint} error={this.validationMessage} animation={this.errorAnimation} />
        <slot />
      </div>
    );
  }
}
