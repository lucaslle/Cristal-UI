import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { FieldHeader, describedBy } from '../../utils/field';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { t } from '../../utils/i18n';
import { tAdvanced } from '../../utils/i18n-advanced';
import { escapeHtml, isEmptyHtml, safeHref } from '../../utils/rich-text';
import { cleanHtml } from '../../utils/rich-text-clean';
import { exec, formatStates, linkAt, onTransfer, rangeIn, resume } from '../../utils/rich-text-edit';
import { LinkForm, RichToolbar, shortcut } from '../../utils/rich-text-view';
import { afterPress, handleInvalid, missingMessage, setFieldValidity } from '../../utils/validation';

/**
 * Éditeur de texte riche au périmètre strict : paragraphes, gras, italique, listes à puces et numérotées, liens.
 * La valeur est du HTML réduit à ces formats, nettoyé à l'entrée, au collage et à chaque émission ; nettoyez-la
 * aussi côté serveur. Raccourcis : Ctrl ou Cmd + B, I, K, et + Maj + 8 ou 7 pour les listes.
 * @part label - Le libellé.
 * @part toolbar - La barre de mise en forme.
 * @part link-form - Le formulaire du lien.
 * @part control - La zone de texte.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 * @prop --cr-rich-text-min-height: Hauteur minimale de la zone de texte (défaut : 120px).
 * @prop --cr-rich-text-max-height: Hauteur au-delà de laquelle la zone défile (défaut : 400px).
 */
@Component({
  tag: 'cr-rich-text',
  styleUrls: ['../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-rich-text.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrRichText extends Mixin(fieldProps) {
  @Element() el!: HTMLCrRichTextElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus de l'éditeur (obligatoire). */
  @Prop() label!: string;
  /** Contenu en HTML ; tout ce qui sort des formats permis est retiré, le texte gardé. */
  @Prop({ mutable: true }) value = '';

  /** Émis à chaque modification ; detail : le HTML nettoyé. */
  @Event() crInput: EventEmitter<string>;
  /** Émis quand le focus quitte l'éditeur après une modification ; detail : le HTML nettoyé. */
  @Event() crChange: EventEmitter<string>;

  @State() touched = false;
  @State() states: Record<string, boolean> = {};
  @State() linkOpen = false;
  @State() linkError = '';

  private area?: HTMLElement;
  private linkInput?: HTMLInputElement;
  private first = '';
  private initialValue = '';
  private fromField = false;
  private before?: string;
  private range?: Range;
  private sent = new Set<string>();

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.area);
  }

  @Listen('focusout')
  onFocusout(event: FocusEvent) {
    if (this.el.contains(event.relatedTarget as Node)) return;
    afterPress(() => (this.touched = true));
    this.linkOpen = false;
    if (this.before !== undefined && this.before !== this.value) this.crChange.emit(this.value);
    this.before = undefined;
    this.sent.clear();
  }

  // Une valeur posée par la page est nettoyée et devient la valeur de départ. Le texte n'est réécrit que s'il diffère :
  // React redonne les props à chaque rendu, et réécrire le même contenu déplacerait le curseur.
  @Watch('value')
  valueChanged(next: string) {
    if (this.fromField) return;
    // Pendant la frappe, React peut redonner une valeur déjà émise mais dépassée : le texte en cours la remplace.
    if (this.sent.has(next)) return void byField(this, () => (this.value = cleanHtml(this.area!.innerHTML)));
    const clean = (this.initialValue = cleanHtml(next));
    if (this.area && cleanHtml(this.area.innerHTML) !== clean) this.area.innerHTML = clean;
    if (clean !== next) this.value = clean;
  }

  componentWillLoad() {
    this.value = this.first = this.initialValue = cleanHtml(this.value);
  }

  componentDidRender() {
    const empty = this.required && isEmptyHtml(this.value);
    this.internals.setFormValue(this.value || null, toState(this, this.value || null));
    setFieldValidity(this, empty ? { valueMissing: true } : {}, empty ? missingMessage('text', t(this.el)) : '', this.area);
  }

  formResetCallback() {
    byField(this, () => (this.value = this.initialValue));
    if (this.area) this.area.innerHTML = this.value;
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = cleanHtml(own))).then(() => this.area && (this.area.innerHTML = this.value));
  }

  // La sélection est gardée pour la barre et le lien, qui prennent un instant le focus.
  @Listen('selectionchange', { target: 'document' })
  onSelection() {
    const range = rangeIn(this.el.shadowRoot!, this.area);
    if (range) (this.range = range), (this.states = formatStates(range));
  }

  private resume = () => resume(this.el.shadowRoot!, this.area!, this.range);

  private format = (command: string, value?: string) => (this.resume(), exec(command, value), this.onSelection());

  private onInput = () => {
    const html = cleanHtml(this.area!.innerHTML);
    this.before ??= this.value;
    if (html === this.value) return;
    byField(this, () => (this.value = html));
    this.sent.add(html);
    this.crInput.emit(html);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const command = shortcut(event);
    if (command) event.preventDefault(), command === 'link' ? this.openLink() : this.format(command);
  };

  private onTransfer = (event: ClipboardEvent | DragEvent) => onTransfer(event, (html) => this.format('insertHTML', html));

  private openLink = () => {
    this.linkError = '';
    this.linkOpen = true;
    requestAnimationFrame(() => this.linkInput?.focus());
  };

  private closeLink = () => ((this.linkOpen = false), this.resume());

  private selectLink() {
    const link = linkAt(this.range);
    if (link) (this.range = document.createRange()), this.range.selectNodeContents(link);
    return link;
  }

  private applyLink = () => {
    const href = safeHref(this.linkInput!.value);
    if (!href) return void (this.linkError = tAdvanced(this.el).badLink);
    this.linkOpen = false;
    const link = this.selectLink();
    if (!link && this.range?.collapsed !== false) this.format('insertHTML', `<a href="${escapeHtml(href)}">${escapeHtml(href)}</a>`);
    else this.format('createLink', href);
  };

  private removeLink = () => ((this.linkOpen = false), this.selectLink() && this.format('unlink'));

  render() {
    const m = tAdvanced(this.el);
    const error = this.error || (this.touched && this.required && isEmptyHtml(this.value) ? missingMessage('text', t(this.el)) : '');
    const locked = this.isDisabled || this.readonly;
    const link = this.linkOpen ? linkAt(this.range) : undefined;
    return (
      <div class="field">
        <FieldHeader id="control" labelId="label" label={this.label} required={this.required} hint={this.hint} error={error} animation={this.errorAnimation} />
        <RichToolbar m={m} states={this.states} disabled={locked} onFormat={this.format} onLink={this.openLink} />
        {this.linkOpen && (
          <LinkForm m={m} href={link?.getAttribute('href') ?? ''} error={this.linkError} existing={!!link} inputRef={(el) => (this.linkInput = el)} onApply={this.applyLink} onRemove={this.removeLink} onClose={this.closeLink} />
        )}
        <div
          ref={(el) => (this.area = el)}
          id="control"
          class="control area error-frame"
          part="control"
          role="textbox"
          aria-multiline="true"
          aria-labelledby="label"
          aria-describedby={describedBy({ id: 'control', hint: this.hint, error })}
          aria-required={this.required ? 'true' : undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-readonly={this.readonly ? 'true' : undefined}
          aria-disabled={this.isDisabled ? 'true' : undefined}
          contentEditable={locked ? 'false' : 'true'}
          tabindex={this.isDisabled ? undefined : '0'}
          innerHTML={this.first}
          onInput={this.onInput}
          onKeyDown={this.onKeyDown}
          onPaste={this.onTransfer}
          onDrop={this.onTransfer}
        />
      </div>
    );
  }
}
