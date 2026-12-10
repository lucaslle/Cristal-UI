import { Build, Component, Element, Prop, State, h } from '@stencil/core';
import { tData } from '../../utils/i18n-data';
import { slotItems } from '../../utils/slot-items';

/**
 * Frise chronologique : une liste ordonnée d'événements (`<ol>`), dans l'ordre écrit, reliés par une ligne.
 * @slot - Les événements, des cr-timeline-item.
 * @part list - La liste (`<ol>`).
 * @part empty - Le texte d'une frise vide.
 * @prop --cr-timeline-line-color: Couleur de la ligne (défaut : var(--cr-color-border)).
 * @prop --cr-timeline-gap: Espace entre deux événements (défaut : var(--cr-spacing-lg)).
 */
@Component({
  tag: 'cr-timeline',
  styleUrl: 'cr-timeline.css',
  shadow: true,
})
export class CrTimeline {
  @Element() el!: HTMLElement;

  /** Nom de la liste pour les lecteurs d'écran (« Historique de la commande »), facultatif. */
  @Prop() label?: string;

  @State() items: Element[] = [];

  private observer?: MutationObserver;

  connectedCallback() {
    this.read();
    if (!Build.isBrowser) return;
    this.observer = new MutationObserver(() => this.read());
    this.observer.observe(this.el, { childList: true });
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  private read() {
    this.items = slotItems(this.el, 'cr-timeline-item');
  }

  render() {
    if (!this.items.length)
      return (
        <p class="empty" part="empty">
          {tData(this.el).timelineEmpty}
        </p>
      );
    return (
      <ol part="list" aria-label={this.label}>
        {this.items.map((_, index) => (
          <li>
            <slot name={`item-${index}`} />
          </li>
        ))}
      </ol>
    );
  }
}
