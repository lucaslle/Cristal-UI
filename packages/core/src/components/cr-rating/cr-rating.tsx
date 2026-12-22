import { AttachInternals, Component, Element, Event, EventEmitter, Listen, Mixin, Prop, State, Watch, h } from '@stencil/core';
import { byField, restore, toState } from '../../utils/field-memory';
import { fieldProps } from '../../utils/field-props';
import { FieldText, RequiredMark, describedBy } from '../../utils/field';
import { t } from '../../utils/i18n';
import { handleInvalid, setFieldValidity } from '../../utils/validation';
import { iconStar } from '../../icons/paths';
import { logicalKey } from '../../utils/dir';

const WAVE_MS = 60;

const Star = ({ index }: { index: number }) => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style={{ '--i': String(index) }}>
    <path d={iconStar.join('')} stroke-linejoin="round" />
  </svg>
);

/**
 * Notation par étoiles : un groupe de boutons radio, une étoile par note possible, sous un titre visible.
 * Les étoiles se remplissent en vague jusqu'à la note choisie, qui rebondit ; le survol prévisualise la note.
 * En lecture seule, les étoiles forment une image nommée par la note (« Note : 4 sur 5 »).
 * @part label - Le titre.
 * @part control - Le groupe des étoiles.
 * @part star - Une étoile (un bouton radio, sauf en lecture seule).
 * @part hint - Le texte d'aide.
 * @part error - Le message d'erreur.
 */
@Component({
  tag: 'cr-rating',
  styleUrls: ['../../global/field.css', '../../global/field-text.css', '../../global/field-size.css', '../../global/field-error.css', '../../global/field-error-motion.css', 'cr-rating.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class CrRating extends Mixin(fieldProps) {
  @Element() el!: HTMLCrRatingElement;
  @AttachInternals() internals: ElementInternals;

  /** Titre affiché au-dessus des étoiles, et nom du groupe pour les lecteurs d'écran (obligatoire). */
  @Prop() label!: string;
  /** Note choisie, de 0 (aucune) à max ; arrondie à l'entier. */
  @Prop({ mutable: true }) value = 0;
  /** Nombre d'étoiles, donc note maximale. */
  @Prop() max = 5;

  /** Émis quand l'utilisateur change la note ; detail : la nouvelle note. */
  @Event() crChange: EventEmitter<number>;
  /** Émis à chaque changement fait par la personne, juste avant crChange ; detail : la nouvelle note. */
  @Event() crInput: EventEmitter<number>;

  @State() touched = false;

  private group?: HTMLElement;
  private initialValue = 0;
  private fromField = false;
  private focusChecked = false;

  @Listen('invalid')
  onInvalid(event: Event) {
    this.touched = true;
    handleInvalid(event, this.el, this.group?.querySelector<HTMLElement>('[tabindex="0"]') ?? undefined);
  }

  componentDidRender() {
    this.internals.setFormValue(this.current() ? String(this.current()) : null, toState(this, this.current() || null));
    const missing = this.required && !this.current();
    setFieldValidity(this, { valueMissing: missing }, missing ? t(this.el).rating : '', this.group?.querySelector<HTMLElement>('[tabindex="0"]') ?? undefined);
    if (this.focusChecked) this.group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    this.focusChecked = false;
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

  formStateRestoreCallback(state: string) {
    restore(this, state, (own) => (this.value = Number(own)));
  }

  // shortcut: pas de demi-étoile, une moyenne (4,3) s'affiche arrondie ; ajouter un remplissage partiel si on en a besoin.
  private current = () => Math.round(Math.min(this.max, Math.max(0, this.value)));

  private select(value: number) {
    if (this.isDisabled || this.readonly || value === this.current()) return;
    byField(this, () => (this.value = value));
    this.crInput.emit(value);
    this.crChange.emit(value);
    // L'étoile choisie rebondit quand la vague de remplissage l'atteint.
    const icon = this.group?.querySelectorAll('.icon')[value - 1];
    if (!icon || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    icon.animate({ transform: ['scale(1)', 'scale(1.35)', 'scale(1)'] }, { duration: 400, delay: (value - 1) * WAVE_MS, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  }

  private onKeyDown = (event: KeyboardEvent) => {
    const value = this.current();
    const target = ({ ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 1, End: this.max } as Record<string, number>)[logicalKey(event.key, this.el)];
    if (target === undefined || this.isDisabled) return;
    event.preventDefault();
    this.focusChecked = true;
    this.select(target < 1 ? this.max : target > this.max ? 1 : target);
  };

  render() {
    const m = t(this.el);
    const value = this.current();
    const stars = Array.from({ length: Math.max(1, this.max) }, (_, index) => index + 1);
    if (this.readonly) {
      return (
        <div class="field">
          <span class="label" part="label" aria-hidden="true">
            {this.label}
          </span>
          <div class="group" part="control" role="img" aria-label={m.ratingImage(this.label, value, this.max)}>
            {stars.map((star) => (
              <span class={{ star: true, on: star <= value }} part="star">
                <Star index={star - 1} />
              </span>
            ))}
          </div>
        </div>
      );
    }
    const error = this.error || (this.touched && this.required && !value ? m.rating : '');
    return (
      <div class="field">
        <span class="label" id="label" part="label">
          {this.label}
          <RequiredMark required={this.required} />
        </span>
        <div
          class="group error-frame"
          part="control"
          role="radiogroup"
          aria-labelledby="label"
          aria-required={this.required ? 'true' : undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy({ id: 'group', hint: this.hint, error })}
          aria-disabled={this.isDisabled ? 'true' : undefined}
          ref={(el) => (this.group = el)}
          onKeyDown={this.onKeyDown}
        >
          {stars.map((star) => (
            <button
              type="button"
              role="radio"
              class={{ star: true, on: star <= value }}
              part="star"
              aria-checked={star === value ? 'true' : 'false'}
              aria-label={m.ratingStar(star, this.max)}
              tabIndex={star === (value || 1) ? 0 : -1}
              disabled={this.isDisabled}
              onClick={() => this.select(star)}
            >
              <Star index={star - 1} />
            </button>
          ))}
        </div>
        <FieldText id="group" hint={this.hint} error={error} animation={this.errorAnimation} />
      </div>
    );
  }
}
