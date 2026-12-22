import { AttachInternals, Build, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, listFromState, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { Affix, FieldHeader, describedBy } from '../../utils/field';
import { watchAffixes } from '../../utils/affix';
import { ListOption, readOptions, revealInList, watchOptions } from '../../utils/listbox';
import { firstEnabled, formValue, restoredSelection, selectionOf, summary, toggle, visibleIndices } from '../../utils/selection';
import { selectKeyboard } from '../../utils/select-keyboard';
import { selectPopup } from '../../utils/select-popup';
import { PopupAnimation } from '../../utils/popup';
import { PopupPanel } from '../../utils/popup-view';
import { ComboTrigger, SelectPanel } from '../../utils/listbox-view';
import { handleInvalid, missingMessage, setFieldValidity } from '../../utils/validation';
import { t } from '../../utils/i18n';

/**
 * Liste déroulante. Les options sont des éléments option enfants.
 * @slot start - Contenu placé dans la bordure, avant la valeur (icône, unité…).
 * @slot end - Contenu placé dans la bordure, après la valeur (unité, bouton…).
 * @part label - Le libellé.
 * @part control - Le bouton qui ouvre la liste.
 * @part listbox - La liste des options.
 * @part option - Une option.
 * @part search - Le champ de recherche (avec searchable).
 * @part match - Les lettres d'une option qui correspondent à la recherche.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-select',
  styleUrls: ['../../global/dir.css', '../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/popup.css', '../../global/popup-animations.css', '../../global/popup-keyframes.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-select.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrSelect extends Mixin(fieldProps) {
  @Element() el!: HTMLElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus de la liste. */
  @Prop() label!: string;
  /** Valeur de l'option sélectionnée (liste simple). */
  @Prop({ mutable: true }) value = '';
  /** Valeurs des options sélectionnées (avec multiple). */
  @Prop({ mutable: true }) values: string[] = [];
  /** Permet de choisir plusieurs options. */
  @Prop() multiple = false;
  /** Ajoute un champ de recherche en haut de la liste. */
  @Prop() searchable = false;
  /** Recherche côté serveur (avec searchable) : pas de filtre local, l'application remplace les options à chaque crSearch. */
  @Prop() remote = false;
  /** Affiche « Recherche en cours… » pendant le chargement des options (avec remote). */
  @Prop() loading = false;
  /** Texte affiché tant qu'aucune option n'est choisie. */
  @Prop() placeholder?: string;
  /** Animation d'ouverture et de fermeture de la liste. */
  @Prop() animation: PopupAnimation = 'fade';

  /** Émis quand la sélection change ; detail : la valeur, ou le tableau des valeurs avec multiple. */
  @Event() crChange: EventEmitter<string | string[]>;
  /** Émis à chaque changement fait par la personne, juste avant crChange ; detail : la valeur, ou la liste des valeurs avec multiple. */
  @Event() crInput: EventEmitter<string | string[]>;
  /** Émis 300 ms après la dernière frappe dans la recherche (avec remote) ; detail : le texte recherché. */
  @Event() crSearch: EventEmitter<string>;

  @State() options: ListOption[] = [];
  @State() open = false;
  @State() active = -1;
  @State() touched = false;
  @State() query = '';

  private trigger?: HTMLButtonElement;
  private listbox?: HTMLElement;
  search?: HTMLInputElement;
  private unwatch?: () => void;
  private initial: string[] = [];
  private fromField = false;
  private labels = new Map<string, string>();
  private keys = selectKeyboard(this);
  private popup = selectPopup(this);

  connectedCallback() {
    if (Build.isBrowser) this.unwatch = watchOptions(this.el, this.onOptions);
  }

  private onOptions = (options: ListOption[]) => {
    this.options = options;
    if (this.remote) this.active = firstEnabled(options, this.visible());
  };

  disconnectedCallback() {
    this.unwatch?.();
    this.popup.destroy();
  }

  componentWillLoad() {
    this.options = readOptions(this.el);
    this.initial = this.selection();
  }

  componentDidRender() {
    this.popup.attach(this.listbox, this.trigger);
    const chosen = this.selection();
    this.options.forEach((option) => chosen.includes(option.value) && this.labels.set(option.value, option.label));
    const missing = this.required && !this.selection().length;
    this.internals.setFormValue(formValue(this.name, this.selection(), this.multiple), toState(this, this.multiple ? this.values : this.value));
    setFieldValidity(this, { valueMissing: missing }, missing ? missingMessage(this.kind(), t(this.el)) : '', this.trigger);
    if (this.open) revealInList(this.listbox?.querySelector<HTMLElement>('[data-active]'));
  }

  @Watch('value')
  @Watch('values')
  remember() {
    if (!this.fromField) this.initial = this.selection();
  }

  formResetCallback() {
    this.setSelection(this.initial);
    this.query = '';
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => this.setSelection(restoredSelection(this.multiple ? listFromState(own) : [own], this.options) ?? this.selection()));
  }

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.trigger);
  }

  private kind = () => (this.multiple ? 'select-multiple' : 'select');

  selection = () => selectionOf(this);

  private setSelection = (next: string[]) => (this.multiple ? (this.values = next) : (this.value = next[0] ?? ''));

  visible = () => (this.searchable && !this.remote ? visibleIndices(this.options, this.query) : [...this.options.keys()]);

  select(index: number) {
    const option = this.options[index];
    if (!option || option.disabled || this.readonly) return;
    this.touched = true;
    const current = this.selection();
    const next = this.multiple ? toggle(current, option.value) : [option.value];
    if (next.join('\n') !== current.join('\n')) {
      byField(this, () => this.setSelection(next));
      this.crInput.emit(this.multiple ? next : next[0]);
      this.crChange.emit(this.multiple ? next : next[0]);
    }
    if (!this.multiple) this.close(this.listbox?.querySelector<HTMLElement>(`#option-${index}`) ?? undefined);
  }

  close = (picked?: HTMLElement) => this.popup.close(picked);
  isOpen = () => this.popup.isOpen();
  show = (index?: number) => (this.readonly ? undefined : this.popup.show(index));
  setQuery = (query: string) => this.keys.setQuery(query);

  render() {
    const id = 'control';
    const selection = this.selection();
    const text = summary(this.options, selection, this.labels);
    const visible = this.visible();
    const error = this.error || (this.touched && this.required && !selection.length ? missingMessage(this.kind(), t(this.el)) : '');
    return (
      <div class="field">
        <FieldHeader id={id} labelId="label" label={this.label} required={this.required} hint={this.hint} error={error} animation={this.errorAnimation} />
        <div class="affixed" ref={watchAffixes}>
        <Affix side="start" />
        <ComboTrigger
          ref={(el) => (this.trigger = el)}
          open={this.open}
          active={this.searchable ? -1 : this.active}
          required={this.required}
          readonly={this.readonly}
          disabled={this.isDisabled}
          error={error}
          describedBy={describedBy({ id, hint: this.hint, error })}
          text={text || this.placeholder}
          isPlaceholder={!text}
          onKeyDown={this.keys.onKeyDown}
          onClick={() => (this.isOpen() ? this.close() : this.show())}
        />
        <Affix side="end" />
        </div>
        <PopupPanel panelRef={(el) => (this.listbox = el)} part="listbox" animation={this.animation}>
          <SelectPanel
            {...{ options: this.options, visible, selection, multiple: this.multiple, active: this.active, open: this.open, searchable: this.searchable, query: this.query, loading: this.loading, m: t(this.el) }}
            searchRef={(el) => (this.search = el)}
            onQuery={this.setQuery}
            onKeyDown={this.keys.onKeyDown}
            onHover={(index) => (this.active = index)}
            onPick={(index) => this.select(index)}
          />
        </PopupPanel>
      </div>
    );
  }
}
