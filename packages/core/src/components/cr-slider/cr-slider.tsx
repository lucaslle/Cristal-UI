import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { rangeKeys } from '../../utils/dir';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { FieldHeader, describedBy } from '../../utils/field';
import { t } from '../../utils/i18n';
import { setFieldValidity } from '../../utils/validation';

/**
 * Curseur : choix d'une valeur numérique dans un intervalle, à la souris, au doigt ou au clavier (flèches, Page précédente/suivante, Début, Fin).
 * Une bulle suit la pastille en affichant la valeur et grossit pendant le glissement ou au focus ; la partie remplie du rail suit la valeur.
 * @part label - Le libellé.
 * @part control - Le curseur natif (input type="range").
 * @part bubble - La bulle qui affiche la valeur.
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-slider',
  styleUrls: ['../../global/dir.css', '../../global/field.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-slider.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrSlider extends Mixin(fieldProps) {
  @Element() el!: HTMLCrSliderElement;
  @AttachInternals() internals: ElementInternals;

  /** Libellé affiché au-dessus du curseur (obligatoire). */
  @Prop() label!: string;
  /** Valeur minimale. */
  @Prop() min = 0;
  /** Valeur maximale. */
  @Prop() max = 100;
  /** Écart entre deux valeurs possibles. */
  @Prop() step = 1;
  /** Valeur choisie, ramenée entre min et max. */
  @Prop({ mutable: true }) value = 0;

  /** Émis pendant le glissement, à chaque nouvelle valeur ; detail : la valeur. */
  @Event() crInput: EventEmitter<number>;
  /** Émis quand l'utilisateur relâche la pastille ou change la valeur au clavier ; detail : la valeur. */
  @Event() crChange: EventEmitter<number>;

  @State() touched = false;

  private input?: HTMLInputElement;
  private initialValue = 0;
  private fromField = false;

  componentDidRender() {
    const value = this.input?.value ?? String(this.value);
    this.internals.setFormValue(value, toState(this, value));
    // Un curseur a toujours une valeur : seul un message error le rend invalide.
    setFieldValidity(this, {}, '', this.input);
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
    this.touched = false;
  }

  // Comme les autres champs : touché après une modification validée ou un envoi refusé (état user-invalid).
  @Listen('invalid')
  onInvalid() {
    this.touched = true;
  }

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = Number(own)));
  }

  private onInput = (event: Event) => {
    byField(this, () => (this.value = (event.target as HTMLInputElement).valueAsNumber));
    this.crInput.emit(this.value);
  };

  render() {
    const value = Math.min(this.max, Math.max(this.min, this.value));
    const ratio = this.max > this.min ? (value - this.min) / (this.max - this.min) : 0;
    return (
      <div class="field">
        <FieldHeader id="control" label={this.label} required={this.required} hint={this.hint} error={this.error} animation={this.errorAnimation} />
        <div class="slider error-frame" style={{ '--ratio': String(ratio) }}>
          <input
            ref={(el) => (this.input = el)}
            id="control"
            class="input"
            part="control"
            type="range"
            min={this.min}
            max={this.max}
            step={this.step}
            value={String(value)}
            required={this.required}
            aria-readonly={this.readonly ? 'true' : undefined}
            onKeyDown={(event: KeyboardEvent) => (this.readonly ? event.key !== 'Tab' && event.preventDefault() : rangeKeys(event))}
            disabled={this.isDisabled}
            aria-invalid={this.error ? 'true' : undefined}
            aria-describedby={describedBy({ id: 'control', hint: this.hint, error: this.error })}
            onInput={this.onInput}
            onChange={() => ((this.touched = true), this.crChange.emit(this.value))}
          />
          <span class="bubble" part="bubble" aria-hidden="true">
            {value.toLocaleString(t(this.el).locale)}
          </span>
        </div>
      </div>
    );
  }
}
