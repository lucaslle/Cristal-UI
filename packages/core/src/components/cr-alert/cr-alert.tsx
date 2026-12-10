import { Build, Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { t } from '../../utils/i18n';
import { AlertIcon, leave, swipe } from '../../utils/alert';
import { iconClose } from '../../icons/paths';
import { inSlot } from '../../utils/children';

export type AlertCloseReason = 'timeout' | 'dismiss' | 'code';

// Un bandeau déjà là au chargement ne se déplie pas : la page sauterait à l'hydratation.
const initial = new WeakSet<Element>(typeof document !== 'undefined' ? Array.from(document.querySelectorAll('cr-alert')) : []);

/**
 * Message d'information, de réussite, d'avertissement ou d'erreur, avec un titre facultatif ; son emplacement décide de son comportement.
 * Dans la page, c'est un bandeau : inséré après le chargement, il se déplie ; avec dismissible, un bouton Fermer le replie.
 * Dans un cr-toaster, c'est une notification : elle glisse depuis le coin et se ferme seule après duration, avec une barre du temps restant
 * qui s'arrête sous la souris ou le focus ; on la ferme aussi avec le bouton Fermer, Échap ou en la faisant glisser sur le côté.
 * Dans les deux cas, son icône se trace.
 * @slot - Le message.
 * @slot action - Un bouton d'action (« Annuler », « Voir le panier ») ; sa présence est annoncée avec le message.
 * @part alert - La boîte du message.
 * @part heading - Le titre.
 * @part close - Le bouton Fermer.
 * @part bar - La barre du temps restant, dans un cr-toaster.
 */
@Component({
  tag: 'cr-alert',
  styleUrls: ['../../global/dir.css', 'cr-alert-vars.css', 'cr-alert.css', 'cr-alert-action.css'],
  shadow: true,
})
export class CrAlert {
  @Element() el!: HTMLCrAlertElement;

  /** Type de message : info, success (réussite), warning (avertissement) ou danger (erreur, lue aussitôt par les lecteurs d'écran). */
  @Prop({ reflect: true }) variant: 'info' | 'success' | 'warning' | 'danger' = 'info';
  /** Titre affiché en gras au-dessus du message. */
  @Prop() heading?: string;
  /** Ajoute un bouton Fermer qui replie et masque le bandeau. Dans un cr-toaster, le bouton est toujours là. */
  @Prop() dismissible = false;
  /** Affiche le message ; à false, il se ferme (replié dans la page, glissé hors du coin dans un cr-toaster). Chaque fermeture le remet à false. */
  @Prop({ mutable: true, reflect: true }) open = true;
  /** Dans un cr-toaster : durée d'affichage en millisecondes avant la fermeture automatique ; 0 : le message reste jusqu'à ce qu'on le ferme. Sans effet dans la page. */
  @Prop() duration = 5000;

  /** Émis à chaque fermeture ; detail : la raison, timeout (fin du temps), dismiss (bouton Fermer, Échap, glissement) ou code (open à false). */
  @Event() crClose: EventEmitter<AlertCloseReason>;

  @State() toast = false;
  @State() visible = false;

  private box?: HTMLElement;
  private timer?: number;
  private exit?: Animation;
  private enter = false;
  private direction = 1;
  private reason?: AlertCloseReason;

  connectedCallback() {
    this.toast = !!this.el.closest('cr-toaster');
  }

  componentWillLoad() {
    this.enter = !this.toast && Build.isBrowser && document.readyState === 'complete' && !initial.has(this.el);
    this.visible = this.open && !this.toast;
  }

  componentDidLoad() {
    // La zone annoncée doit exister vide avant le message, sinon les lecteurs d'écran ne lisent pas la notification.
    if (this.toast) this.timer = window.setTimeout(() => this.open && this.openChanged(), 100);
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
  }

  @Watch('open')
  async openChanged() {
    if (this.open) {
      this.reason = undefined;
      this.exit?.cancel();
      this.box?.style.removeProperty('transform');
      this.box?.style.removeProperty('opacity');
      this.visible = true;
      return;
    }
    // Une notification fermée avant d'avoir paru : rien à animer, mais la fermeture est signalée.
    if (!this.visible || !this.box) return this.toast && this.emitClose();
    this.exit = leave(this.el, this.box, this.toast, this.direction);
    await this.exit.finished.catch(() => undefined);
    this.direction = 1;
    if (this.open) return;
    this.visible = false;
    this.emitClose();
  }

  private emitClose() {
    const reason = this.reason ?? 'code';
    this.reason = undefined;
    this.crClose.emit(reason);
  }

  private close = (direction = 1, reason: AlertCloseReason = 'dismiss') => {
    this.direction = direction;
    this.reason = reason;
    this.open = false;
  };

  private onPointerDown = swipe((direction) => this.close(direction));

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') this.close();
  };

  render() {
    const m = t(this.el);
    const { toast, visible } = this;
    const action = inSlot(this.el, 'action')[0]?.textContent?.trim();
    return (
      <Host hidden={!toast && !visible} data-toast={toast ? '' : undefined} data-enter={this.enter ? '' : undefined}>
        <div class="clip">
          <div
            class="alert"
            part="alert"
            data-visible={visible ? '' : undefined}
            ref={(el) => (this.box = el)}
            onKeyDown={toast ? this.onKeyDown : undefined}
            onPointerDown={toast ? this.onPointerDown : undefined}
          >
            {visible && <AlertIcon variant={this.variant} />}
            <div class="content" role={this.variant === 'danger' ? 'alert' : 'status'}>
              {visible && <span class="sr-only">{m.alertPrefix[this.variant]}</span>}
              {visible && this.heading && (
                <strong class="heading" part="heading">
                  {this.heading}
                </strong>
              )}
              {visible && <slot />}
              {visible && action && <span class="sr-only">{m.alertAction(action)}</span>}
            </div>
            {visible && action && (
              <span class="action">
                <slot name="action" />
              </span>
            )}
            {visible && (toast || this.dismissible) && (
              <button type="button" class="close" part="close" aria-label={m.close} onClick={() => this.close()}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d={iconClose.join('')} stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                </svg>
              </button>
            )}
            {visible && toast && this.duration > 0 && (
              <span class="bar" part="bar" style={{ animationDuration: `${this.duration}ms` }} onAnimationEnd={() => this.close(1, 'timeout')} />
            )}
          </div>
        </div>
      </Host>
    );
  }
}
