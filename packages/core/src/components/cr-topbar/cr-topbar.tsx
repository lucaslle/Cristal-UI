import { Build, Component, Element, Host, Prop, State, h } from '@stencil/core';
import { t } from '../../utils/i18n';
import { narrowRule } from '../../utils/sidebar';
import { iconMenu } from '../../icons/paths';

/**
 * Barre du haut d'une application, bannière de la page : titre au début, actions, puis zone utilisateur.
 * Avec sidebar, un bouton « Menu » ouvre la barre latérale quand elle est en panneau (écran étroit).
 * Elle publie sa hauteur dans --cr-topbar-offset, sur la racine : la barre latérale se place dessous.
 * @slot - Le titre de l'application ou de la page, tronqué s'il manque de place.
 * @slot actions - Les actions : boutons, boutons-icônes, bascule de thème, menu.
 * @slot user - La zone utilisateur : un cr-menu dont le slot trigger montre l'avatar et le nom.
 * @part bar - La barre.
 * @part menu - Le bouton « Menu ».
 * @part title - Le titre.
 * @part actions - La zone des actions.
 * @part user - La zone utilisateur.
 */
@Component({
  tag: 'cr-topbar',
  styleUrls: ['cr-topbar-vars.css', 'cr-topbar.css'],
  shadow: true,
})
export class CrTopbar {
  @Element() el!: HTMLElement;

  /** Identifiant de la cr-sidebar qu'ouvre le bouton « Menu ». Sans lui, pas de bouton. */
  @Prop() sidebar?: string;
  /** Nom du bouton « Menu » (« Menu » par défaut). */
  @Prop() menuLabel?: string;

  /** Panneau de la barre latérale ouvert. */
  @State() expanded = false;

  private watcher?: MutationObserver;
  private resize?: ResizeObserver;

  private target = () => (this.sidebar ? (document.getElementById(this.sidebar) as HTMLCrSidebarElement | null) : null);

  connectedCallback() {
    if (!Build.isBrowser) return;
    this.resize = new ResizeObserver(() => document.documentElement.style.setProperty('--cr-topbar-offset', `${this.el.offsetHeight}px`));
    this.resize.observe(this.el);
    this.watcher = new MutationObserver(() => (this.expanded = !!this.target()?.hasAttribute('open')));
  }

  componentDidLoad() {
    const target = this.target();
    if (target) this.watcher?.observe(target, { attributes: true, attributeFilter: ['open'] });
  }

  disconnectedCallback() {
    this.resize?.disconnect();
    this.watcher?.disconnect();
    document.documentElement.style.removeProperty('--cr-topbar-offset');
  }

  render() {
    // Lu sur l'attribut : au rendu serveur, la barre latérale n'est peut-être pas encore chargée.
    const breakpoint = Number(this.target()?.getAttribute('breakpoint')) || 768;
    return (
      <Host role="banner">
        {this.sidebar && <style>{narrowRule(breakpoint, '.bar .menu{display:inline-flex}')}</style>}
        <div class="bar" part="bar">
          {this.sidebar && (
            <button class="menu" part="menu" type="button" aria-label={this.menuLabel ?? t(this.el).menu} aria-expanded={this.expanded ? 'true' : 'false'} onClick={() => this.target()?.toggle()}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d={iconMenu.join('')} />
              </svg>
            </button>
          )}
          <div class="title" part="title">
            <slot />
          </div>
          <div class="actions" part="actions">
            <slot name="actions" />
          </div>
          <div class="user" part="user">
            <slot name="user" />
          </div>
        </div>
      </Host>
    );
  }
}
