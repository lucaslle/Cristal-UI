import { AttachInternals, Component, Element, Host, Prop, h } from '@stencil/core';
import { iconArrowDown, iconArrowUp } from '../../icons/paths';
import { AlertIcon } from '../../utils/alert';
import { t } from '../../utils/i18n';
import { tData } from '../../utils/i18n-data';
import type { NumberAnimation } from '../../utils/number-views';
import { changeText, changeTone } from '../../utils/stat';
import { setStates } from '../../utils/states';

const Arrow = ({ paths }: { paths: string[] }) => (
  <svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {paths.map((d) => (
      <path d={d} />
    ))}
  </svg>
);

/**
 * Chiffre clé : un libellé, une valeur en grand (le nombre animé de Cristal), une évolution et une courbe (le mini-graphique), dans une carte.
 * L'évolution se lit sans la couleur : flèche, signe, et une phrase pour les lecteurs d'écran (« en hausse de 12 % par rapport au mois dernier »).
 * @part card - La carte.
 * @part label - Le libellé.
 * @part value - La valeur et son unité.
 * @part change - L'évolution.
 * @part sparkline - La courbe.
 * @part error - Le message d'erreur.
 * @prop --cr-stat-value-size: Taille de la valeur (défaut : var(--cr-font-size-heading-2)).
 * @prop --cr-stat-gap: Espace entre les lignes de la carte (défaut : var(--cr-spacing-xs)).
 * @prop --cr-stat-sparkline-height: Hauteur de la courbe (défaut : 32px).
 */
@Component({
  tag: 'cr-stat',
  styleUrl: 'cr-stat.css',
  shadow: true,
})
export class CrStat {
  @Element() el!: HTMLElement;
  @AttachInternals() internals!: ElementInternals;

  /** Ce que mesure la carte (« Chiffre d'affaires ») ; nomme aussi la courbe (obligatoire). */
  @Prop() label!: string;
  /** La valeur, formatée dans la langue de la page et animée à chaque changement. */
  @Prop() value = 0;
  /** Nombre de décimales affichées. */
  @Prop() decimals = 0;
  /** Unité affichée après la valeur (« € », « jours »). */
  @Prop() unit?: string;
  /** Animation de la valeur, celle du nombre animé : roll (par défaut), flap, blur, stagger, decode ou count. */
  @Prop() animation: NumberAnimation = 'roll';
  /** Évolution en pour cent (12 pour +12 %). Absente : pas de zone d'évolution. */
  @Prop() change?: number;
  /** Période de comparaison, affichée et lue après l'évolution (« par rapport au mois dernier »). */
  @Prop() period?: string;
  /** La hausse est défavorable (retours, délais) : les couleurs s'inversent, pas le signe ni la flèche. */
  @Prop({ reflect: true }) inverse = false;
  /** Série de la courbe (en JavaScript ou en React : un tableau de nombres). Vide : pas de courbe. */
  @Prop() values: number[] = [];
  /** Données en cours de chargement : la carte garde sa taille finale. */
  @Prop({ reflect: true }) loading = false;
  /** Message affiché à la place de la valeur, de l'évolution et de la courbe (« Chiffres indisponibles. Rechargez la page. »). */
  @Prop() error?: string;

  componentDidLoad() {
    if (!this.label) console.warn("cr-stat : la carte n'a pas de label.");
  }

  componentDidRender() {
    setStates(this.internals, { loading: this.loading && !this.error, error: !!this.error });
  }

  private renderChange() {
    const m = tData(this.el);
    const { direction, mood } = changeTone(this.change!, this.inverse);
    const { shown, spoken } = changeText(this.change!, this.period, m);
    return (
      <p class="change" part="change" data-mood={mood}>
        <span class="shown" aria-hidden="true">
          {direction !== 'steady' && <Arrow paths={direction === 'up' ? iconArrowUp : iconArrowDown} />}
          <strong>{shown}</strong>
          {this.period && <span class="period">{this.period}</span>}
        </span>
        <span class="sr-only">{spoken}</span>
      </p>
    );
  }

  private body() {
    if (this.error)
      return (
        <p class="error" part="error">
          <AlertIcon variant="danger" />
          {this.error}
        </p>
      );
    if (this.loading)
      return [
        <div class="value">
          <cr-skeleton shape="block" width="60%" height="1.2em" />
        </div>,
        <div class="change">
          <cr-skeleton width="45%" height="1em" />
        </div>,
        <cr-skeleton class="sparkline" shape="block" height="var(--cr-stat-sparkline-height, 32px)" />,
        <span class="sr-only">{t(this.el).loading}</span>,
      ];
    return [
      <div class="value" part="value">
        <cr-number value={this.value} decimals={this.decimals} animation={this.animation} />
        {this.unit && <span class="unit">{` ${this.unit}`}</span>}
      </div>,
      this.change !== undefined && this.change !== null && this.renderChange(),
      this.values.length > 0 && <cr-sparkline class="sparkline" part="sparkline" label={this.label} values={this.values} variant="area" />,
    ];
  }

  render() {
    return (
      <Host aria-busy={this.loading && !this.error ? 'true' : null}>
        <cr-card part="card">
          <div class="stat">
            <p class="label" part="label">
              {this.label}
            </p>
            {this.body()}
          </div>
        </cr-card>
      </Host>
    );
  }
}
