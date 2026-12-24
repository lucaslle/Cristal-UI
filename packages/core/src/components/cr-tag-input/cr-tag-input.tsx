import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, listFromState, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { t } from '../../utils/i18n';
import { FieldHeader, describedBy } from '../../utils/field';
import { reducedMotion } from '../../utils/popup';
import { afterPress, handleInvalid, setFieldValidity } from '../../utils/validation';
import { iconClose } from '../../icons/paths';

/**
 * Saisie d'étiquettes : chaque mot validé (Entrée ou virgule) devient une pastille, retirable avec ×.
 * @part label - Le libellé.
 * @part control - La zone bordée qui regroupe les étiquettes et la saisie.
 * @part tag - Une étiquette.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-tag-input',
  styleUrls: ['../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-tag-input.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrTagInput extends Mixin(fieldProps) {
  @Element() el!: HTMLElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus du champ. */
  @Prop() label!: string;
  /** Étiquettes saisies. */
  @Prop({ mutable: true }) values: string[] = [];
  /** Texte indicatif affiché quand le champ est vide. */
  @Prop() placeholder?: string;

  /** Émis quand la liste change ; detail : les étiquettes. */
  @Event() crChange: EventEmitter<string[]>;
  /** Émis à chaque changement fait par la personne, juste avant crChange ; detail : les étiquettes. */
  @Event() crInput: EventEmitter<string[]>;

  @State() message = '';
  @State() touched = false;
  /** Étiquettes ajoutées par l'utilisateur : seules elles jouent l'animation d'apparition, pas celles du départ. */
  @State() fresh: string[] = [];

  private input?: HTMLInputElement;
  private list?: HTMLElement;
  private initial: string[] = [];
  private fromField = false;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.input);
  }

  componentWillLoad() {
    this.initial = this.values;
  }

  @Watch('values')
  remember() {
    if (!this.fromField) this.initial = this.values;
  }

  formResetCallback() {
    this.values = this.initial;
    if (this.input) this.input.value = '';
    this.message = '';
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.values = listFromState(own) ?? this.values));
  }

  componentDidRender() {
    const data = new FormData();
    if (this.name) this.values.forEach((value) => data.append(this.name!, value));
    this.internals.setFormValue(this.values.length ? data : null, toState(this, this.values));
    const missing = this.required && !this.values.length;
    setFieldValidity(this, missing ? { valueMissing: true } : {}, missing ? t(this.el).tagsMissing : '', this.input);
  }

  private update(next: string[], message: string) {
    byField(this, () => (this.values = next));
    this.message = message;
    this.crInput.emit(next);
    this.crChange.emit(next);
  }

  private add(text: string) {
    if (this.readonly) return;
    const words = text.split(',').map((word) => word.trim()).filter(Boolean);
    const fresh = words.filter((word, i) => !this.values.some((v) => v.toLowerCase() === word.toLowerCase()) && words.indexOf(word) === i);
    if (fresh.length) this.fresh = [...this.fresh, ...fresh];
    if (fresh.length) this.update([...this.values, ...fresh], t(this.el).tagsAdded(fresh, this.values.length + fresh.length));
    else if (words.length) this.message = t(this.el).tagDuplicate(words[0]);
  }

  private async remove(value: string, refocus: boolean) {
    const tag = Array.from(this.list?.children ?? []).find((el) => (el as HTMLElement).dataset.value === value) as HTMLElement | undefined;
    if (tag && !reducedMotion()) await tag.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.6)', opacity: 0 }], { duration: 160, easing: 'ease-in' }).finished;
    const next = this.values.filter((v) => v !== value);
    this.update(next, t(this.el).tagRemoved(value, next.length));
    if (refocus) this.input?.focus();
  }

  private onKeyDown = (event: KeyboardEvent) => {
    const input = event.target as HTMLInputElement;
    if ((event.key === 'Enter' || event.key === ',') && input.value.trim()) {
      event.preventDefault();
      this.add(input.value);
      input.value = '';
    } else if (event.key === 'Enter') this.internals.form?.requestSubmit();
    else if (event.key === 'Backspace' && !input.value && this.values.length) this.remove(this.values[this.values.length - 1], false);
  };

  private onPaste = (event: ClipboardEvent) => {
    const text = event.clipboardData?.getData('text') ?? '';
    if (!text.includes(',')) return;
    event.preventDefault();
    this.add(text);
  };

  render() {
    const id = 'control';
    const error = this.error || (this.touched && this.required && !this.values.length ? t(this.el).tagsMissing : '');
    const m = t(this.el);
    return (
      <div class="field">
        <FieldHeader id={id} label={this.label} required={this.required} hint={this.hint} error={error} animation={this.errorAnimation} />
        <div class={{ tags: true, 'error-frame': true, invalid: !!error, disabled: this.isDisabled }} part="control" onClick={() => this.input?.focus()}>
          <ul ref={(el) => (this.list = el)} class="list" aria-label={m.tagsList(this.label, this.values.length)}>
            {this.values.map((value) => (
              <li key={value} class={{ tag: true, pop: this.fresh.includes(value) }} part="tag" data-value={value}>
                {value}
                <button type="button" class="remove" aria-label={m.tagRemove(value)} disabled={this.isDisabled || this.readonly} onClick={(event) => (event.stopPropagation(), this.remove(value, true))}>
                  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                    <path d={iconClose.join('')} stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
          <input
            ref={(el) => (this.input = el)}
            id={id}
            class="entry"
            placeholder={this.values.length ? '' : this.placeholder}
            disabled={this.isDisabled}
            readOnly={this.readonly}
            aria-required={this.required ? 'true' : undefined}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={[describedBy({ id, hint: this.hint, error }), `${id}-help`].filter(Boolean).join(' ')}
            onKeyDown={this.onKeyDown}
            onPaste={this.onPaste}
            onBlur={(event) => (afterPress(() => (this.touched = true)), (event.target as HTMLInputElement).value.trim() && (this.add((event.target as HTMLInputElement).value), ((event.target as HTMLInputElement).value = '')))}
          />
        </div>
        <span id={`${id}-help`} class="sr-only">
          {m.tagsHelp}
        </span>
        <span class="sr-only" role="status">
          {this.message}
        </span>
      </div>
    );
  }
}
