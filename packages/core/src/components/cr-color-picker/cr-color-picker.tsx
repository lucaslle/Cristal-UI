import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { areaKey, contrastText, followHsv, hsvToHex, parseHex, parseList } from '../../utils/color';
import { ColorBox, ColorPanel, Contrast, trackArea } from '../../utils/color-view';
import { calendarPopup } from '../../utils/date-field';
import { FieldHeader, describedBy } from '../../utils/field';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { t } from '../../utils/i18n';
import { tAdvanced } from '../../utils/i18n-advanced';
import type { Popup } from '../../utils/popup';
import { afterPress, handleInvalid, missingMessage, setFieldValidity } from '../../utils/validation';

/**
 * Sélecteur de couleur : la valeur hexadécimale se tape dans le champ, ou se choisit dans un panneau ouvert par le
 * bouton aperçu (zone de nuances, barre de teintes, palette de l'application). `contrast-with` affiche et annonce le
 * contraste de la couleur choisie avec une couleur de référence, et sa conformité au seuil AA (4,5:1).
 * @part label - Le libellé.
 * @part control - Le champ texte de la valeur.
 * @part button - Le bouton aperçu qui ouvre le panneau.
 * @part panel - Le panneau.
 * @part area - La zone de nuances.
 * @part hue - La barre de teintes.
 * @part swatch - Une couleur de la palette.
 * @part contrast - Le contraste affiché.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-color-picker',
  styleUrls: ['../../global/field.css', '../../global/field-box.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/popup.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-color-picker.css', 'color-picker-panel.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrColorPicker extends Mixin(fieldProps) {
  @Element() el!: HTMLCrColorPickerElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus du champ (obligatoire). */
  @Prop() label!: string;
  /** Couleur choisie, `#rrggbb` en minuscules ; chaîne vide sans couleur. */
  @Prop({ mutable: true }) value = '';
  /** Couleurs proposées dans le panneau, séparées par des virgules (« #0f766e, #1d4ed8 ») ; les invalides sont ignorées. */
  @Prop() swatches?: string;
  /** Couleur de référence du contraste (le texte blanc d'un bouton : `#ffffff`) ; invalide ou absente, aucun contraste n'est affiché. */
  @Prop() contrastWith?: string;

  /** Émis à chaque modification, pendant un glissement compris ; detail : la couleur `#rrggbb`. */
  @Event() crInput: EventEmitter<string>;
  /** Émis quand la couleur est validée (palette, fin d'un glissement, touche, champ texte quitté) ; detail : la couleur `#rrggbb`. */
  @Event() crChange: EventEmitter<string>;

  @State() text = '';
  @State() open = false;
  @State() hsv = { h: 0, s: 0, v: 0 };
  @State() touched = false;
  @State() badText = false;
  @State() announced = '';

  private input?: HTMLInputElement;
  private toggle?: HTMLButtonElement;
  private panel?: HTMLElement;
  private area?: HTMLElement;
  private popup?: Popup;
  private initialValue = '';
  private fromField = false;
  private before?: string;
  private announceTimer?: ReturnType<typeof setTimeout>;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.input);
  }

  // Une valeur posée par le code met à jour le champ et le panneau, sans événement.
  @Watch('value')
  valueChanged(next: string) {
    if (!this.fromField) {
      this.initialValue = next;
      this.text = next;
      this.badText = false;
      this.follow(next);
    }
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => (this.announced = this.contrastText()), 500);
  }

  componentWillLoad() {
    this.value = this.initialValue = this.text = parseHex(this.value) ?? '';
    this.follow(this.value);
  }

  componentDidLoad() {
    this.popup = calendarPopup(this.el, this.panel!, this.toggle, () => (this.open = false));
  }

  componentDidRender() {
    const [flag, message] = this.problem();
    this.internals.setFormValue(this.value || null, toState(this, this.value || null));
    setFieldValidity(this, flag ? { [flag]: true } : {}, message, this.input);
    if (this.open && !this.popup?.isOpen()) {
      this.popup?.open();
      this.area?.focus();
    }
  }

  disconnectedCallback() {
    this.popup?.destroy();
    clearTimeout(this.announceTimer);
  }

  formResetCallback() {
    this.value = this.initialValue;
    this.text = this.value;
    this.badText = false;
    this.touched = false;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = parseHex(own) ?? ''));
  }

  private follow = (hex: string) => hex && (this.hsv = followHsv(hex, this.hsv.h));
  private contrastText = () => contrastText(this.value, this.contrastWith, tAdvanced(this.el), t(this.el).locale);
  private problem = (): ['badInput' | 'valueMissing' | undefined, string] =>
    this.badText ? ['badInput', tAdvanced(this.el).invalidColor] : this.required && !this.value ? ['valueMissing', missingMessage('text', t(this.el))] : [undefined, ''];

  /** Nouvelle couleur venue de la personne : crInput à chaque pas, crChange à la fin du geste si elle a changé depuis son début. */
  private apply(hex: string, commit: boolean) {
    this.before ??= this.value;
    this.text = hex;
    this.badText = false;
    afterPress(() => (this.touched = true));
    if (hex !== this.value) {
      byField(this, () => (this.value = hex));
      this.crInput.emit(hex);
    }
    if (!commit) return;
    if (this.before !== this.value) this.crChange.emit(this.value);
    this.before = undefined;
  }

  private setHsv = (h: number, s: number, v: number, commit: boolean) => ((this.hsv = { h, s, v }), this.apply(hsvToHex(h, s, v), commit));

  private onInput = (event: Event) => {
    this.text = (event.target as HTMLInputElement).value;
    this.before ??= this.value;
    const hex = parseHex(this.text);
    if (hex && hex !== this.value) this.follow(hex), byField(this, () => (this.value = hex)), this.crInput.emit(hex);
  };

  // Champ quitté : une saisie reconnue est réécrite au format ; une saisie invalide rend la couleur d'avant et affiche l'erreur.
  private onChange = () => {
    const hex = this.text.trim() ? parseHex(this.text) : '';
    if (hex !== undefined) return this.apply(hex, true);
    afterPress(() => (this.touched = this.badText = true));
    byField(this, () => (this.value = this.before ?? this.value));
    this.before = undefined;
  };

  private onAreaKey = (event: KeyboardEvent) => {
    const next = areaKey(event.key, event.shiftKey, this.hsv.s, this.hsv.v);
    if (next) this.setHsv(this.hsv.h, next[0], next[1], true), event.preventDefault();
  };

  private onAreaPointer = (event: PointerEvent) =>
    trackArea(event, (s, v) => this.setHsv(this.hsv.h, s, v, false), () => this.apply(this.value, true));

  render() {
    const m = tAdvanced(this.el);
    const error = this.error || (this.touched ? this.problem()[1] : '');
    return (
      <div class="field">
        <FieldHeader id="control" label={this.label} required={this.required} hint={this.hint} error={error} animation={this.errorAnimation} />
        <ColorBox
          {...{ text: this.text, value: this.value, required: this.required, readonly: this.readonly, disabled: this.isDisabled, open: this.open, error, m }}
          inputRef={(el) => (this.input = el)}
          toggleRef={(el) => (this.toggle = el)}
          describedBy={describedBy({ id: 'control', hint: this.hint, error })}
          onInput={this.onInput}
          onChange={this.onChange}
          onToggle={() => (this.popup?.isOpen() ? this.popup.close() : (this.open = true))}
        />
        <Contrast text={this.contrastText()} announced={this.announced} />
        <ColorPanel
          {...{ hsv: this.hsv, value: this.value, swatches: parseList(this.swatches), m }}
          panelRef={(el) => (this.panel = el)}
          areaRef={(el) => (this.area = el)}
          onClose={() => this.popup?.close()}
          onAreaKey={this.onAreaKey}
          onAreaPointer={this.onAreaPointer}
          onHue={(hue, commit) => this.setHsv(hue, this.hsv.s, this.hsv.v, commit)}
          onSwatch={(hex) => (this.follow(hex), this.apply(hex, true))}
        />
      </div>
    );
  }
}
