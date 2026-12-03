import { Build, Component, Element, Host, Method, h } from '@stencil/core';
import { t } from '../../utils/i18n';

const popovers = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

/**
 * Zone fixe en bas à droite de l'écran qui empile les cr-alert en notifications, la plus récente en bas.
 * C'est un repère « Notifications » : on l'atteint au clavier ou au lecteur d'écran pour activer une action.
 * Elle s'affiche dans la couche supérieure du navigateur, au-dessus d'une modale ouverte avant elle.
 * La fonction toast() la crée au besoin.
 * @slot - Les cr-alert.
 */
@Component({
  tag: 'cr-toaster',
  styleUrl: 'cr-toaster.css',
  shadow: true,
})
export class CrToaster {
  @Element() el!: HTMLCrToasterElement;

  componentDidLoad() {
    if (Build.isBrowser && popovers && this.el.isConnected) this.el.showPopover();
  }

  /** Repasse au-dessus d'une modale ouverte depuis l'affichage de la zone (appelée par toast() à chaque notification). */
  @Method()
  async raise() {
    if (!popovers || !this.el.isConnected) return;
    if (this.el.matches(':popover-open')) this.el.hidePopover();
    this.el.showPopover();
  }

  render() {
    return (
      <Host role="region" aria-label={t(this.el).notifications} popover={popovers ? 'manual' : undefined}>
        <slot />
      </Host>
    );
  }
}
