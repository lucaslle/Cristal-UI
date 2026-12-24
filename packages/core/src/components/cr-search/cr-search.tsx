import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { fieldProps } from '../../utils/field-props';
import { FieldText, RequiredMark, describedBy } from '../../utils/field';
import { t } from '../../utils/i18n';
import { handleInvalid, setFieldValidity } from '../../utils/validation';
import { MAX_ROLLS, MorphIcon, NoResults, ROLL_MS, RecentSearches, RollingPlaceholder, flyTo, reducedMotion } from '../../utils/search-views';
import { byField, restore, toState } from '../../utils/field-memory';

/**
 * Champ de recherche. En entrant dans le champ, la loupe devient une flèche qui efface la recherche.
 * Options : mots qui défilent dans le texte indicatif, recherches récentes en puces, état « aucun résultat ».
 * @slot - Les résultats, affichés sous le champ.
 * @slot start - Contenu placé dans la bordure, avant la valeur (icône, unité…).
 * @slot end - Contenu placé dans la bordure, après la valeur (unité, bouton…).
 * @part control - Le champ.
 * @part icon - Le bouton loupe / flèche.
 * @part chip - Une recherche récente.
 * @part empty - L'état « aucun résultat ».
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-search',
  styleUrls: ['../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', 'cr-search.css', 'search-arrow.css', 'search-placeholder.css', 'search-no-results.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrSearch extends Mixin(fieldProps) {
  @Element() el!: HTMLCrSearchElement;
  @AttachInternals() internals: ElementInternals;

  /** Nom du champ lu par les lecteurs d'écran (le champ n'a pas de libellé visible). */
  @Prop() label!: string;
  /** Texte recherché. */
  @Prop({ mutable: true }) value = '';
  /** Texte indicatif affiché quand le champ est vide (« Rechercher »). */
  @Prop() placeholder?: string;
  /** Mots qui défilent après le texte indicatif, un par seconde (« Rechercher chaussures », puis « sacs »…), au plus quatre fois. */
  @Prop() placeholderWords?: string[];
  /** Recherches récentes, en puces sous le champ vide ; un clic fait voler la puce dans le champ. */
  @Prop() recent?: string[];
  /** Affiche l'état « aucun résultat » pour le texte recherché. */
  @Prop() noResults = false;
  /**
   * Style : outline (pilule bordée, par défaut), filled (fond teinté, trait en bas), underline (trait en bas seulement)
   * ou expand (bouton loupe rond qui s'ouvre en champ quand on y entre).
   */
  @Prop({ reflect: true }) variant: 'outline' | 'filled' | 'underline' | 'expand' = 'outline';

  /** Émis à chaque frappe, au choix d'une recherche récente et à l'effacement ; detail : le texte. */
  @Event() crInput: EventEmitter<string>;
  /** Émis sur Entrée ; detail : le texte. Le formulaire parent est aussi envoyé. */
  @Event() crSubmit: EventEmitter<string>;
  /** Émis quand le champ perd le focus après modification ; detail : le texte. */
  @Event() crChange: EventEmitter<string>;

  @State() focused = false;
  @State() word = 0;
  @State() touched = false;

  private root?: HTMLElement;
  private input?: HTMLInputElement;
  private timer?: number;
  private initial = '';
  private fromField = false;

  @Watch('value')
  remember() {
    if (!this.fromField) this.initial = this.value;
  }

  formResetCallback() {
    this.value = this.initial;
    // Le rendu peut ne pas avoir encore montré la dernière frappe : sans changement visible pour lui, il ne réécrirait pas le champ.
    if (this.input) this.input.value = this.initial;
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = own));
  }

  componentDidLoad() {
    this.initial = this.value;
    this.roll();
  }

  disconnectedCallback() {
    clearInterval(this.timer);
  }

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.input);
  }

  componentDidRender() {
    this.internals.setFormValue(this.value, toState(this, this.value));
    const missing = this.required && !this.value;
    setFieldValidity(this, { valueMissing: missing }, missing ? t(this.el).required : '', this.input);
  }

  @Watch('placeholderWords')
  roll() {
    clearInterval(this.timer);
    this.word = 0;
    const last = Math.min((this.placeholderWords?.length ?? 0) - 1, MAX_ROLLS);
    if (last < 1 || reducedMotion()) return;
    this.timer = window.setInterval(() => {
      this.word += 1;
      if (this.word >= last) clearInterval(this.timer);
    }, ROLL_MS);
  }

  private set(value: string) {
    byField(this, () => (this.value = value));
    this.crInput.emit(value);
  }

  private clear = () => {
    if (this.value) this.set('');
    this.input?.focus();
  };

  private pick(query: string, text: HTMLElement) {
    if (!reducedMotion()) flyTo(text, this.input!);
    this.set(query);
    this.input?.focus();
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.value) {
      event.preventDefault();
      this.set('');
    } else if (event.key === 'Enter') {
      this.crSubmit.emit(this.value);
      this.internals.form?.requestSubmit();
    }
  };

  private onFocusOut = (event: FocusEvent) => {
    this.focused = this.root!.contains(event.relatedTarget as Node | null);
  };

  render() {
    const m = t(this.el);
    const open = this.focused || !!this.value;
    const words = this.placeholderWords ?? [];
    const rolling = !this.value && words.length > 0;
    const error = this.error || (this.touched && this.required && !this.value ? m.required : '');
    return (
      <div class="root" ref={(el) => (this.root = el)} data-open={open ? '' : undefined} onFocusin={() => (this.focused = true)} onFocusout={this.onFocusOut}>
        <div class="bar">
          <button
            type="button"
            class="icon"
            part="icon"
            tabIndex={open ? 0 : -1}
            aria-hidden={open ? undefined : 'true'}
            aria-label={m.searchClear}
            disabled={this.isDisabled || this.readonly}
            onClick={this.clear}
          >
            <MorphIcon />
          </button>
          <slot name="start" />
          <span class="entry">
          {rolling && <RollingPlaceholder placeholder={this.placeholder} word={words[this.word]} index={this.word} />}
          <input
            ref={(el) => (this.input = el)}
            part="control"
            type="search"
            name={this.name}
            value={this.value}
            placeholder={rolling ? undefined : this.placeholder}
            aria-label={this.label}
            required={this.required}
            readOnly={this.readonly}
            disabled={this.isDisabled}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy({ id: 'control', hint: this.hint, error })}
            autocomplete="off"
            onInput={(event) => this.set((event.target as HTMLInputElement).value)}
            onChange={() => this.crChange.emit(this.value)}
            onKeyDown={this.onKeyDown}
          />
          </span>
          <slot name="end" />
          <RequiredMark required={this.required} />
        </div>
        <FieldText id="control" hint={this.hint} error={error} animation={this.errorAnimation} />
        {!this.value && this.recent?.length ? <RecentSearches recent={this.recent} m={m} disabled={this.isDisabled || this.readonly} onPick={(query, text) => this.pick(query, text)} /> : null}
        <div role="status">{this.noResults && this.value && <NoResults query={this.value} m={m} />}</div>
        <slot />
      </div>
    );
  }
}
