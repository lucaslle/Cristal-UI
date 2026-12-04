import { Component, Element, Prop, h } from '@stencil/core';
import { t } from '../../utils/i18n';

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

/**
 * Lien d'évitement « Aller au contenu », à placer en premier dans la page : masqué jusqu'au premier Tab,
 * il porte le focus sur le contenu principal, d'où repart la tabulation suivante.
 * @part link - Le lien.
 */
@Component({
  tag: 'cr-skip-link',
  styleUrl: 'cr-skip-link.css',
  shadow: true,
})
export class CrSkipLink {
  @Element() el!: HTMLElement;

  /** Identifiant du contenu principal ; par défaut, le premier élément main de la page. */
  @Prop() target?: string;
  /** Texte du lien (« Skip to content », ou « Aller au contenu » en français, par défaut). */
  @Prop() label?: string;

  private skip = (event: MouseEvent) => {
    event.preventDefault();
    const main = this.target ? document.getElementById(this.target) : document.querySelector('main');
    if (!main) {
      console.warn(`cr-skip-link : la cible « ${this.target ?? 'main'} » est absente de la page.`);
      return;
    }
    if (!main.matches(FOCUSABLE)) main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  };

  render() {
    return (
      <a part="link" href={`#${this.target ?? ''}`} onClick={this.skip}>
        {this.label ?? t(this.el).skipToContent}
      </a>
    );
  }
}
