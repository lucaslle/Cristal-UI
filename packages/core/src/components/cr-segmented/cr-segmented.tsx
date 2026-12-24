import { AttachInternals, Build, Component, Element, Event, EventEmitter, Host, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { FieldText, RequiredMark } from '../../utils/field';
import { ListOption, watchOptions } from '../../utils/listbox';
import { countFor, observeThumb, placeThumb, readSegments, tabPanels } from '../../utils/segmented-segments';
import { SegmentContent, fieldAria, segmentRole, tabPanel } from '../../utils/segmented-tabs';
import { setFieldValidity } from '../../utils/validation';
import { logicalKey } from '../../utils/dir';

/**
 * Choix d'une option parmi quelques-unes, côte à côte (Jour, Semaine, Mois…). Les options sont des éléments option enfants ;
 * data-count sur une option ajoute un compteur, qui compte et rebondit quand on choisit l'option.
 * Avec des enfants cr-tab-panel à la place, le contrôle devient des onglets : chaque panneau donne un onglet,
 * seul le panneau choisi est affiché et il arrive du côté du changement.
 * @slot - Les cr-tab-panel, en mode onglets.
 * @part control - Le groupe des segments.
 * @part segment - Un segment (un onglet en mode onglets).
 * @part thumb - La pastille (ou le trait) qui glisse sous le segment choisi ; absente avec variant clip.
 * @part panel - La zone du panneau affiché, en mode onglets.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-segmented',
  styleUrls: ['../../global/dir.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', 'cr-segmented.css', 'segmented-clip.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrSegmented extends Mixin(fieldProps) {
  @Element() el!: HTMLCrSegmentedElement;
  @AttachInternals() internals: ElementInternals;

  /** Nom lu par les lecteurs d'écran (le contrôle, ou la barre d'onglets, n'a pas de libellé visible). */
  @Prop() label!: string;
  /**
   * Valeur de l'option choisie ; la première option disponible par défaut.
   * En mode onglets : value du cr-tab-panel choisi, ou à défaut sa position en texte ("0", "1"…).
   */
  @Prop({ mutable: true }) value = '';
  /**
   * Style : thumb (pastille en relief, libellé en gras), clip (pastille colorée, le texte ne devient blanc que là où elle passe),
   * underline (trait qui glisse sous le libellé) ou outline (pastille teintée et cerclée dans un rail bordé).
   */
  @Prop({ reflect: true }) variant: 'thumb' | 'clip' | 'underline' | 'outline' = 'thumb';
  /** Segments à la largeur de leur libellé, la pastille change de largeur en glissant ; sinon largeurs égales. */
  @Prop({ reflect: true }) fit = false;

  /** Émis quand l'option (ou l'onglet) choisie change ; detail : sa valeur. */
  @Event() crChange: EventEmitter<string>;
  /** Émis à chaque changement fait par la personne, juste avant crChange ; detail : la valeur choisie. */
  @Event() crInput: EventEmitter<string>;

  @State() options: ListOption[] = [];
  @State() touched = false;
  /** Nombre affiché pendant que le compteur de l'option choisie compte. */
  @State() counting?: number;
  @State() direction?: 'next' | 'prev';

  private group?: HTMLElement;
  private thumb?: HTMLElement;
  private overlay?: HTMLElement;
  private unwatch?: () => void;
  private resize?: ResizeObserver;
  private stopCount?: () => void;
  private initial = '';
  private fromField = false;
  private focusChecked = false;

  connectedCallback() {
    if (Build.isBrowser) this.unwatch = watchOptions(this.el, (options) => (this.options = options), readSegments);
  }

  componentWillLoad() {
    this.options = readSegments(this.el);
    this.initial = this.value;
  }

  disconnectedCallback() {
    this.unwatch?.();
    this.resize?.disconnect();
    this.resize = undefined;
    this.stopCount?.();
  }

  @Watch('value')
  valueChanged(next: string, previous: string) {
    if (!this.fromField) this.initial = next;
    const index = (value: string) => this.options.findIndex((option) => option.value === value);
    this.direction = index(next) > index(previous) ? 'next' : 'prev';
  }

  componentDidRender() {
    this.internals.setFormValue(this.tabs() ? null : this.selected(), this.tabs() ? null : toState(this, this.selected()));
    // Un choix est toujours fait : seul un message error rend le contrôle invalide (jamais en mode onglets).
    if (this.tabs()) this.internals.setValidity({});
    else setFieldValidity(this, {}, '', this.group?.querySelector<HTMLElement>('button.checked') ?? undefined);
    if (!Build.isBrowser || !this.group) return;
    this.place();
    this.resize ??= observeThumb(this.el, this.group, this.place);
    if (this.focusChecked) this.group.querySelector<HTMLElement>('button.checked')?.focus();
    this.focusChecked = false;
  }

  formResetCallback() {
    if (!this.tabs()) this.value = this.initial;
    this.touched = false;
  }

  // Touché après un choix ou un envoi refusé, comme les autres champs (état user-invalid).
  @Listen('invalid') onInvalid() { this.touched = true; }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = own));
  }

  private tabs = () => tabPanels(this.el).length > 0;

  private selected = () => this.value || (this.options.find((option) => !option.disabled)?.value ?? '');

  private place = () => placeThumb(this.group, this.thumb, this.overlay);

  private select(value: string) {
    if (this.isDisabled || this.readonly || value === this.selected()) return;
    byField(this, () => (this.value = value));
    this.crInput.emit(value);
    this.crChange.emit(value);
    this.touched = true;
    this.stopCount?.();
    this.stopCount = countFor(this.options, value, (counting) => (this.counting = counting));
  }

  private onKeyDown = (event: KeyboardEvent) => {
    const enabled = this.options.filter((option) => !option.disabled);
    const index = enabled.findIndex((option) => option.value === this.selected());
    // Une barre d'onglets horizontale ne répond qu'aux flèches gauche et droite.
    const vertical = this.tabs() ? {} : { ArrowDown: index + 1, ArrowUp: index - 1 };
    const target = ({ ArrowRight: index + 1, ArrowLeft: index - 1, ...vertical, Home: 0, End: enabled.length - 1 } as Record<string, number>)[logicalKey(event.key, this.el)];
    if (target === undefined || !enabled.length) return;
    event.preventDefault();
    this.focusChecked = true;
    this.select(enabled[(target + enabled.length) % enabled.length].value);
  };

  private content = (option: ListOption, checked: boolean) => <SegmentContent option={option} counting={checked ? this.counting : undefined} />;

  render() {
    const tabs = this.tabs();
    const selected = this.selected();
    // Une valeur inconnue montre le premier onglet : une barre d'onglets sans onglet choisi n'aurait plus d'arrêt de tabulation.
    const current = tabs ? Math.max(0, this.options.findIndex((option) => option.value === selected)) : -1;
    const isChecked = (option: ListOption, index: number) => (tabs ? index === current : option.value === selected);
    return (
      <Host data-tabs={tabs ? '' : undefined}>
        <div
          class="group error-frame"
          part="control"
          role={tabs ? 'tablist' : 'radiogroup'}
          aria-label={this.label}
          {...(tabs ? {} : fieldAria(this))}
          aria-disabled={this.isDisabled ? 'true' : undefined}
          ref={(el) => (this.group = el)}
          onKeyDown={this.onKeyDown}
        >
          {this.variant !== 'clip' && <span class="thumb" part="thumb" ref={(el) => (this.thumb = el)} />}
          {this.options.map((option, index) => {
            const checked = isChecked(option, index);
            return (
              <button
                type="button"
                {...segmentRole(tabs, index, checked)}
                class={{ segment: true, checked }}
                part="segment"
                aria-label={option.count !== undefined ? `${option.label} (${option.count})` : undefined}
                tabIndex={checked ? 0 : -1}
                disabled={this.isDisabled || option.disabled}
                onClick={() => this.select(option.value)}
              >
                {this.content(option, checked)}
              </button>
            );
          })}
          {this.variant === 'clip' && (
            <div class="overlay" aria-hidden="true" ref={(el) => (this.overlay = el)}>
              {this.options.map((option, index) => (
                <span class="segment" data-checked={isChecked(option, index) ? '' : undefined}>
                  {this.content(option, isChecked(option, index))}
                </span>
              ))}
            </div>
          )}
        </div>
        {!tabs && <RequiredMark required={this.required} />}
        {!tabs && <FieldText id="group" hint={this.hint} error={this.error} animation={this.errorAnimation} />}
        {tabs && tabPanel(current, this.direction)}
      </Host>
    );
  }
}
