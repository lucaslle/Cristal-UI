import { Build, Component, Element, State, h } from '@stencil/core';
import { tData } from '../../utils/i18n-data';
import { slotItems } from '../../utils/slot-items';

const isEmpty = (item: Element) => !item.children.length && !item.textContent?.trim();

/**
 * Liste libellés/valeurs : une vraie liste de descriptions (`<dl>`), chaque valeur rattachée à son libellé.
 * Deux colonnes quand son conteneur dépasse 30rem, chaque libellé au-dessus de sa valeur en dessous.
 * @slot - Les paires, des cr-description-item.
 * @part list - La liste (`<dl>`).
 * @part term - Chaque libellé (`<dt>`).
 * @part details - Chaque valeur (`<dd>`).
 * @prop --cr-description-list-gap: Espace entre les paires (défaut : var(--cr-spacing-sm)).
 * @prop --cr-description-list-term-color: Couleur des libellés (défaut : var(--cr-color-text-muted)).
 */
@Component({
  tag: 'cr-description-list',
  styleUrl: 'cr-description-list.css',
  shadow: true,
})
export class CrDescriptionList {
  @Element() el!: HTMLElement;

  @State() items: Element[] = [];

  private observer?: MutationObserver;

  connectedCallback() {
    this.read();
    if (!Build.isBrowser) return;
    // Le contenu des valeurs compte aussi : une valeur vidée ou remplie change le tiret.
    this.observer = new MutationObserver(() => this.read());
    this.observer.observe(this.el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['label'] });
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  private read() {
    this.items = slotItems(this.el, 'cr-description-item');
  }

  render() {
    const m = tData(this.el);
    return (
      <dl part="list">
        {this.items.map((item, index) => [
          <dt part="term">{item.getAttribute('label')}</dt>,
          <dd part="details">
            <slot name={`item-${index}`} />
            {isEmpty(item) && [
              <span class="none" aria-hidden="true">
                —
              </span>,
              <span class="sr-only">{m.notProvided}</span>,
            ]}
          </dd>,
        ])}
      </dl>
    );
  }
}
