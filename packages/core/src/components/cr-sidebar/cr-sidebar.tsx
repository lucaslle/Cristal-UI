import { AttachInternals, Build, Component, Element, Event, EventEmitter, Host, Listen, Method, Prop, State, Watch, h } from '@stencil/core';
import { t } from '../../utils/i18n';
import { backdropClick, releaseScroll, syncDialog } from '../../utils/overlay';
import { extraCurrents, initialOf, narrowQuery, narrowRule, wideRule } from '../../utils/sidebar';
import { hideTooltip, showTooltip, tooltipTarget } from '../../utils/sidebar-tooltip';
import { setStates } from '../../utils/states';
import { iconChevronLeft, iconChevronRight, iconClose } from '../../icons/paths';
import { COLLAPSED, NARROW } from './sidebar-rules';

/**
 * Barre latérale d'une application : les rubriques sont des liens a href écrits par l'application,
 * et des cr-sidebar-group pour les sous-rubriques. La page courante se marque par aria-current="page" sur son lien.
 * Sous le seuil (breakpoint), elle n'occupe aucune place et s'ouvre en panneau modal, depuis le bord de début.
 * Au-dessus, elle se replie en icônes (collapsed) : chaque rubrique montre son libellé en infobulle, son initiale si elle n'a pas d'icône.
 * @slot - Les rubriques : des liens a href et des cr-sidebar-group.
 * @part panel - Le dialog qui porte la barre, modal en panneau.
 * @part nav - Le bloc de navigation.
 * @part close - Le bouton Fermer du panneau.
 * @part collapse - Le bouton qui replie et déplie la barre.
 * @part tooltip - L'infobulle de la barre repliée.
 */
@Component({
  tag: 'cr-sidebar',
  styleUrls: ['../../global/dir.css', '../../global/dir-icon.css', '../../global/nav-link.css', 'cr-sidebar-vars.css', 'cr-sidebar.css'],
  shadow: true,
})
export class CrSidebar {
  @Element() el!: HTMLElement;
  @AttachInternals() internals!: ElementInternals;

  /** Nom du bloc de navigation (« Main navigation », ou « Navigation principale » en français, par défaut). */
  @Prop() label?: string;
  /** Largeur d'écran, en pixels, sous laquelle la barre devient un panneau. */
  @Prop({ reflect: true }) breakpoint = 768;
  /** Panneau ouvert, sous le seuil seulement. */
  @Prop({ mutable: true, reflect: true }) open = false;
  /** Repliée en icônes, au-dessus du seuil (sans effet en panneau). */
  @Prop({ mutable: true, reflect: true }) collapsed = false;

  /** Émis à chaque fermeture du panneau : Échap, bouton Fermer, clic à côté, choix d'une rubrique, passage au-dessus du seuil. */
  @Event() crClose: EventEmitter<void>;
  /** Émis à chaque changement de collapsed, par le bouton ou par le code ; detail : le nouvel état, à garder pour le rendre au chargement. */
  @Event() crCollapse: EventEmitter<boolean>;

  @State() narrow = false;

  private dialog?: HTMLDialogElement;
  private observer?: MutationObserver;
  private media?: MediaQueryList;
  private current?: Element;
  private tip?: HTMLElement;
  private backdrop = backdropClick(() => (this.open = false));

  /** Ouvre ou ferme le panneau (sous le seuil). */
  @Method()
  async toggle() {
    this.open = !this.open;
  }

  @Watch('collapsed')
  collapsedChanged() {
    hideTooltip(this.tip);
    this.crCollapse.emit(this.collapsed);
  }

  /** Repliée pour de bon : au-dessus du seuil. */
  private get folded() {
    return this.collapsed && !this.narrow;
  }

  @Listen('pointerover')
  @Listen('focusin')
  showLabel(event: Event) {
    const target = this.folded ? tooltipTarget(event) : undefined;
    if (target && this.tip) showTooltip(this.tip, target.anchor, target.text);
    else hideTooltip(this.tip);
  }

  @Listen('pointerleave')
  @Listen('focusout')
  hideLabel() {
    hideTooltip(this.tip);
  }

  // Sur la page entière : une infobulle de survol se masque avec Échap même quand le focus est ailleurs (WCAG 1.4.13).
  @Listen('keydown', { target: 'document' })
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') hideTooltip(this.tip);
  }

  @Watch('open')
  openChanged() {
    const dialog = this.dialog;
    if (!dialog) return;
    if (this.open && !this.narrow) this.open = false;
    else if (this.open && !dialog.matches(':modal')) {
      // Un dialog ouvert sans être modal ne peut pas passer modal : on le ferme d'abord.
      dialog.close();
      syncDialog(dialog, true);
    } else if (!this.open && dialog.matches(':modal')) dialog.close();
  }

  connectedCallback() {
    if (!Build.isBrowser) return;
    this.listen();
    if (this.observer) return;
    this.observer = new MutationObserver(() => this.scan());
    this.observer.observe(this.el, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current'] });
  }

  @Watch('breakpoint')
  listen() {
    this.media?.removeEventListener('change', this.onMedia);
    this.media = matchMedia(narrowQuery(this.breakpoint));
    this.media.addEventListener('change', this.onMedia);
    this.onMedia();
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.observer = undefined;
    this.media?.removeEventListener('change', this.onMedia);
    if (this.dialog?.matches(':modal')) this.dialog.close();
  }

  componentWillLoad() {
    this.scan();
  }

  componentDidRender() {
    setStates(this.internals, { panel: this.narrow, open: this.open, collapsed: this.folded });
    this.el.querySelectorAll('cr-sidebar-group').forEach((group) => (group.collapsed = this.folded));
  }

  private onMedia = () => {
    this.narrow = !!this.media?.matches;
    if (!this.narrow) this.open = false;
  };

  private onClose = () => {
    // L'événement close arrive après coup : celui du passage en modal tombe quand le dialog est déjà rouvert.
    if (this.dialog?.open) return;
    releaseScroll();
    syncDialog(this.dialog, false);
    // De retour en barre : le dialog reste ouvert sans être modal (attribut seul, sans déplacer le focus).
    this.dialog?.setAttribute('open', '');
    this.open = false;
    this.crClose.emit();
  };

  private onNavClick = (event: MouseEvent) => {
    if (this.open && (event.target as Element).closest?.('a')) this.open = false;
  };

  /** Une seule page courante, et quand elle change, son groupe s'ouvre ; une rubrique sans icône reçoit son initiale. */
  private scan() {
    const links = Array.from(this.el.querySelectorAll('a'));
    for (const link of links) {
      if (link.firstElementChild) delete link.dataset.initial;
      else link.dataset.initial = initialOf(link.textContent ?? '');
    }
    const extras = extraCurrents(links);
    if (extras.length) {
      console.warn('cr-sidebar : plusieurs liens portent aria-current="page" ; seul le premier est gardé.');
      extras.forEach((link) => link.removeAttribute('aria-current'));
    }
    const current = links.find((link) => link.getAttribute('aria-current') === 'page');
    const group = current !== this.current && current?.closest('cr-sidebar-group');
    if (group) group.open = true;
    this.current = current;
  }

  render() {
    const m = t(this.el);
    return (
      <Host>
        <style>{narrowRule(this.breakpoint, NARROW) + wideRule(this.breakpoint, COLLAPSED)}</style>
        {/* Sans être modal, le dialog n'est qu'une boîte : il n'est annoncé comme fenêtre qu'en panneau. */}
        <dialog ref={(el) => (this.dialog = el)} part="panel" open role={this.open ? undefined : 'presentation'} aria-label={this.open ? this.label ?? m.sidebarLabel : undefined} onClose={this.onClose} {...this.backdrop}>
          <button class="close" part="close" type="button" aria-label={m.close} onClick={() => (this.open = false)}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d={iconClose.join('')} />
            </svg>
          </button>
          <nav part="nav" aria-label={this.label ?? m.sidebarLabel} onClick={this.onNavClick}>
            <slot />
          </nav>
          <button class="collapse" part="collapse" type="button" aria-label={this.collapsed ? m.sidebarExpand : m.sidebarCollapse} aria-expanded={this.collapsed ? 'false' : 'true'} onClick={() => (this.collapsed = !this.collapsed)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-dir-icon>
              <path d={(this.collapsed ? iconChevronRight : iconChevronLeft).join('')} />
            </svg>
          </button>
        </dialog>
        <div ref={(el) => (this.tip = el)} class="tip" part="tooltip" popover="manual" aria-hidden="true" />
      </Host>
    );
  }
}
