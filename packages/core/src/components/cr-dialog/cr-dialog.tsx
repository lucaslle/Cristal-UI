import { AttachInternals, Component, Element, Event, EventEmitter, Prop, Watch, h } from '@stencil/core';
import { t } from '../../utils/i18n';
import { OverlayContent, backdropClick, releaseScroll, syncDialog } from '../../utils/overlay';
import { setStates } from '../../utils/states';

/**
 * Fenêtre modale, basée sur l'élément dialog natif.
 * @slot - Contenu de la fenêtre.
 * @slot footer - Boutons d'action.
 * @part dialog - L'élément dialog.
 * @part title - Le titre.
 * @part close - Le bouton Fermer.
 * @part body - La zone de contenu.
 * @part description - L'explication, avec description.
 * @part footer - La zone des actions.
 */
@Component({
  tag: 'cr-dialog',
  styleUrls: ['../../global/overlay.css', 'cr-dialog.css'],
  shadow: true,
})
export class CrDialog {
  @Element() el!: HTMLElement;
  @AttachInternals() internals!: ElementInternals;

  /** Ouvre ou ferme la fenêtre. */
  @Prop({ mutable: true, reflect: true }) open = false;
  /** Titre affiché, et nom de la fenêtre pour les lecteurs d'écran. */
  @Prop() label!: string;
  /** Libellé du bouton de fermeture (« Close », ou « Fermer » en français, par défaut). */
  @Prop() closeLabel?: string;

  /** Demande de confirmation ou avertissement : la fenêtre est annoncée comme telle (role alertdialog). */
  @Prop() alert = false;
  /** Explication affichée sous le titre et annoncée comme description de la fenêtre. */
  @Prop() description?: string;

  /** Un clic sur le fond assombri, à côté, ferme la fenêtre ; false pour l'empêcher (formulaire long, confirmation). */
  @Prop() closeOnBackdrop = true;

  /** Émis à chaque fermeture : Échap, bouton Fermer, clic à côté (avec closeOnBackdrop) ou open à false. */
  @Event() crClose: EventEmitter<void>;

  private dialog?: HTMLDialogElement;
  private backdrop = backdropClick(() => this.closeOnBackdrop && (this.open = false));

  @Watch('open')
  openChanged() {
    syncDialog(this.dialog, this.open);
  }

  componentDidLoad() {
    this.openChanged();
  }

  disconnectedCallback() {
    if (this.dialog?.open) releaseScroll();
  }

  private onClose = () => {
    releaseScroll();
    this.open = false;
    this.crClose.emit();
  };

  componentDidRender() {
    setStates(this.internals, { open: this.open });
  }

  render() {
    return (
      <dialog
        ref={(el) => (this.dialog = el)}
        class="dialog"
        part="dialog"
        role={this.alert ? 'alertdialog' : undefined}
        aria-labelledby="title"
        aria-describedby={this.description ? 'description' : undefined}
        onClose={this.onClose}
        {...this.backdrop}
      >
        <OverlayContent
          label={this.label}
          description={this.description}
          closeLabel={this.closeLabel ?? t(this.el).close}
          hasFooter={!!this.el.querySelector('[slot="footer"]')}
          onCloseClick={() => (this.open = false)}
        />
      </dialog>
    );
  }
}
