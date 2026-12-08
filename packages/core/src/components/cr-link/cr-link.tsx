import { Component, Element, Host, Prop, h } from '@stencil/core';
import { iconExternalLink } from '../../icons/paths';
import { t } from '../../utils/i18n';

/**
 * Lien de texte, souligné, à la police et à la taille du texte autour.
 * Un nouvel onglet (external ou target="_blank") est signalé par une icône collée au dernier mot
 * et par « (s'ouvre dans un nouvel onglet) » dans le nom du lien.
 * Préférer cr-button avec href pour une action isolée, et Link de Next.js pour un lien interne sans rechargement.
 * @slot - Texte du lien.
 * @part link - L'élément a.
 * @part icon - L'icône du nouvel onglet.
 * @prop --cr-link-color - Couleur du lien (--cr-color-primary-text).
 * @prop --cr-link-hover-color - Couleur au survol (--cr-color-text).
 */
@Component({
  tag: 'cr-link',
  styleUrl: 'cr-link.css',
  shadow: { delegatesFocus: true },
})
export class CrLink {
  @Element() el!: HTMLCrLinkElement;

  /** Adresse du lien. Sans href, le texte reste du texte : ni lien, ni focalisable. */
  @Prop() href?: string;

  /** Cible du lien ; _blank l'ouvre dans un nouvel onglet, signalé comme avec external. */
  @Prop() target?: string;

  /** Ouvre le lien dans un nouvel onglet (target="_blank"), signalé à l'œil et au lecteur d'écran. */
  @Prop() external = false;

  /** Nom accessible quand le lien n'a pas de texte. */
  @Prop() label?: string;

  componentDidLoad() {
    if (!this.label && !this.el.textContent?.trim()) console.warn(`cr-link : lien sans texte ni label (${this.href ?? 'sans href'}).`);
  }

  render() {
    const newTab = this.external || this.target === '_blank';
    const text = t(this.el).newTab;
    return (
      <Host>
        <a
          part="link"
          href={this.href}
          target={this.external ? '_blank' : this.target}
          rel={newTab ? 'noopener noreferrer' : undefined}
          aria-label={this.label ? (newTab ? `${this.label} ${text}` : this.label) : undefined}
        >
          <slot />
          {newTab && [
            <span class="icon" aria-hidden="true">
              {'⁠'}
              <svg part="icon" aria-hidden="true" viewBox="0 0 24 24">
                <path d={iconExternalLink.join('')} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>,
            !this.label && <span class="sr-only"> {text}</span>,
          ]}
        </a>
      </Host>
    );
  }
}
